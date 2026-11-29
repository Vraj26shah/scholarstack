import { beforeEach, describe, expect, it, vi } from 'vitest';

// The sign-in itself is on the phone; the account call fails like a phone with no connection.
vi.mock('../lib/auth', () => ({
  authGateway: {
    token: async () => 'h.eyJzZXNzaW9uX2lkIjoiczEifQ.s',
    email: async () => 'asha@vitbhopal.ac.in',
    signOut: vi.fn(async () => {}),
  },
}));
vi.mock('../lib/feature-switches', () => ({ featureSwitches: async () => [] }));

const { ApiError, api } = await import('../lib/api');
const { useSession } = await import('../lib/session');
const me = vi.spyOn(api, 'me');
const signOutHere = vi.spyOn(api, 'signOutHere').mockResolvedValue({ ok: true });

const saved = {
  id: 'u1',
  email: 'asha@vitbhopal.ac.in',
  fullName: 'Asha',
  isAdmin: false,
  emailOptIn: true,
  devices: [],
  deviceCooldownUntil: null,
  maxDevices: 2,
  instantDeviceRemoval: false,
  freeSwitch: true,
};

describe('no connection', () => {
  beforeEach(() => {
    localStorage.clear();
    // This sign-in was registered before (so the page asks "who am I?" straight away).
    localStorage.setItem('ss_claimed_session', 's1');
    me.mockReset();
    useSession.setState({ status: 'loading', me: null, offline: false });
  });

  it('keeps a signed-in student signed in with the account saved on the phone', async () => {
    localStorage.setItem('ss_me_offline', JSON.stringify(saved));
    me.mockRejectedValue(new ApiError(0, 'NETWORK', 'offline'));
    await useSession.getState().bootstrap();
    expect(useSession.getState()).toMatchObject({ status: 'ready', offline: true, me: { id: 'u1' } });
  });

  it('without a saved account it says it is unavailable (never "signed out")', async () => {
    me.mockRejectedValue(new ApiError(0, 'NETWORK', 'offline'));
    await useSession.getState().bootstrap();
    expect(useSession.getState().status).toBe('unavailable');
  });

  it('saves the account when online, and forgets it on sign-out (telling the server first)', async () => {
    me.mockResolvedValue(saved as never);
    await useSession.getState().bootstrap();
    expect(JSON.parse(localStorage.getItem('ss_me_offline')!).id).toBe('u1');
    await useSession.getState().signOut();
    expect(signOutHere).toHaveBeenCalled();
    expect(localStorage.getItem('ss_me_offline')).toBeNull();
    expect(useSession.getState().status).toBe('signed-out');
  });
});
