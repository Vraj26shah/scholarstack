import type { DeviceDto, MeDto } from '@ss/contracts';
import { create } from 'zustand';
import { ApiError, api } from './api';
import { authGateway } from './auth';
import { deviceLabel } from './device-label';
import { featureSwitches } from './feature-switches';
import { phoneKey } from './native-push';

export type SessionStatus =
  | 'loading'
  | 'unavailable'
  | 'signed-out'
  | 'ready'
  | 'replaced'
  | 'device-limit'
  /** The app on this phone is still signed in to another student's account. */
  | 'phone-in-use';

export type SessionReplacementReason = 'newer-sign-in' | 'device-check' | null;

interface SessionState {
  status: SessionStatus;
  me: MeDto | null;
  blockingDevices: DeviceDto[];
  replacedReason: SessionReplacementReason;
  /** No connection: the account shown is the one saved on this device, and pages show what they kept. */
  offline: boolean;
  bootstrap(): Promise<void>;
  /** After an explicit sign-in (or "sign in again here"): claim this device. */
  claim(): Promise<void>;
  setMe(me: MeDto): void;
  signOut(): Promise<void>;
  handleProblem(error: ApiError): void;
}

let claimInFlight: Promise<void> | null = null;

/**
 * Which sign-in this browser has already registered as a device. Lets the first page load after
 * a sign-in register the device straight away, instead of asking "who am I?" first and getting
 * a 409 back (which browsers print in red in the console). Only ever skips a request: the
 * server still decides, and still refuses a copied session.
 */
const CLAIMED_KEY = 'ss_claimed_session';
function sessionIdOf(token: string): string {
  try {
    const part = token.split('.')[1] ?? '';
    const json = JSON.parse(atob(part.replace(/-/g, '+').replace(/_/g, '/'))) as { session_id?: string };
    return json.session_id ?? token.slice(-24);
  } catch {
    return token.slice(-24);
  }
}
function claimedFor(token: string): boolean {
  try {
    return localStorage.getItem(CLAIMED_KEY) === sessionIdOf(token);
  } catch {
    return true; // storage unavailable: keep the old behaviour
  }
}
async function rememberClaim() {
  try {
    const token = await authGateway.token();
    if (token) localStorage.setItem(CLAIMED_KEY, sessionIdOf(token));
  } catch {
    // best effort
  }
}
let bootstrapInFlight: Promise<void> | null = null;

/**
 * The account as it was last seen on this device, so a signed-in student without a connection
 * still gets their app (tools, timetable, saved menus) instead of a "can't reach us" screen. Only
 * what the header and screens need; it is dropped on sign-out.
 */
const ME_KEY = 'ss_me_offline';
function saveMe(me: MeDto) {
  try {
    localStorage.setItem(ME_KEY, JSON.stringify(me));
  } catch {
    // storage blocked: no offline account
  }
}
function savedMe(email: string | null): MeDto | null {
  try {
    const me = JSON.parse(localStorage.getItem(ME_KEY) ?? 'null') as MeDto | null;
    return me && typeof me.id === 'string' && (!email || me.email === email) ? me : null;
  } catch {
    return null;
  }
}
const forgetMe = () => {
  try {
    localStorage.removeItem(ME_KEY);
  } catch {
    // ignore
  }
};
const isOffline = (e: unknown) => e instanceof ApiError && e.code === 'NETWORK';

type Set = (s: Partial<SessionState>) => void;

async function claimDevice(set: Set): Promise<void> {
  try {
    await api.claim(deviceLabel(), await phoneKey());
    await rememberClaim();
    // Verify the browser accepted the HttpOnly device cookie before treating sign-in as complete.
    const me = await api.me();
    saveMe(me);
    set({ status: 'ready', me, blockingDevices: [], replacedReason: null, offline: false });
  } catch (e) {
    if (e instanceof ApiError && e.code === 'DEVICE_LIMIT') {
      return set({ status: 'device-limit', blockingDevices: (e.details as DeviceDto[]) ?? [] });
    }
    if (e instanceof ApiError && e.code === 'PHONE_IN_USE') return set({ status: 'phone-in-use' });
    throw e;
  }
}

export const useSession = create<SessionState>((set, get) => ({
  status: 'loading',
  me: null,
  blockingDevices: [],
  replacedReason: null,
  offline: false,

  bootstrap() {
    if (bootstrapInFlight) return bootstrapInFlight;
    // Show account checking while a fresh bootstrap is in progress (not when only coming back
    // online with a saved account on screen).
    if (!get().offline) set({ status: 'loading' });
    // The launch switches load alongside the account (never longer than 2 s), so the header
    // draws My orders, Admin and the account button together instead of one after another.
    const switches = Promise.race([featureSwitches(), new Promise((r) => setTimeout(r, 2000))]);
    bootstrapInFlight = (async () => {
      try {
        const token = await authGateway.token();
        if (!token) return set({ status: 'signed-out', me: null, replacedReason: null });
        // First load with this sign-in in this browser: register the device right away.
        if (!claimedFor(token)) return await get().claim();
        const [me] = await Promise.all([api.me(), switches]);
        saveMe(me);
        set({ status: 'ready', me, replacedReason: null, offline: false });
      } catch (e) {
        if (e instanceof ApiError && e.code === 'SESSION_REPLACED') return; // handled by the listener
        // No connection: carry on with the account saved on this device, and check again as soon
        // as the phone is back online.
        if (isOffline(e)) {
          const me = savedMe(await authGateway.email().catch(() => null));
          if (me) {
            set({ status: 'ready', me, replacedReason: null, offline: true });
            window.addEventListener('online', () => void get().bootstrap(), { once: true });
            return;
          }
        }
        if (e instanceof ApiError && e.status === 401) {
          await authGateway.signOut();
          return set({ status: 'signed-out', me: null, replacedReason: null });
        }
        // Keep the auth identity intact on network/API errors; offer a retry instead of
        // incorrectly presenting the visitor as signed out.
        set({ status: 'unavailable' });
      }
    })().finally(() => {
      bootstrapInFlight = null;
    });
    return bootstrapInFlight;
  },

  claim() {
    // Single flight: concurrent callers share one claim (see ApiClient.useClaimer).
    claimInFlight ??= claimDevice(set).finally(() => {
      claimInFlight = null;
    });
    return claimInFlight;
  },

  setMe(me) {
    set({ me });
  },

  async signOut() {
    try {
      localStorage.removeItem(CLAIMED_KEY);
    } catch {
      // ignore
    }
    forgetMe();
    // Tell the server first (never waiting more than 3 s): in the app this lets go of the phone,
    // so another student can sign in on it straight away.
    await Promise.race([api.signOutHere().catch(() => {}), new Promise((r) => setTimeout(r, 3000))]);
    await authGateway.signOut();
    set({ status: 'signed-out', me: null, replacedReason: null, offline: false });
  },

  handleProblem(error) {
    if (error.code === 'SESSION_REPLACED' && get().status !== 'replaced') {
      const reason = (error.details as { reason?: SessionReplacementReason } | undefined)?.reason;
      set({
        status: 'replaced',
        replacedReason: reason === 'device-check' ? 'device-check' : 'newer-sign-in',
      });
    }
  },
}));

api.onSessionProblem((e) => useSession.getState().handleProblem(e));
api.useClaimer(() => useSession.getState().claim());
