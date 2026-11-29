import { ClaimDeviceBody, EmailPrefsBody, UpdateProfileBody, deviceLabel } from '@ss/contracts';
import { Hono } from 'hono';
import { sha256Hex } from '../../infrastructure/crypto';
import {
  type AppEnv,
  authenticate,
  cookieDeviceId,
  requireLive,
  setDeviceCookie,
  throttle,
} from '../helpers';

export const meRoutes = new Hono<AppEnv>();

/** After an explicit sign-in: register this device and take over the live session. */
meRoutes.post('/session/claim', async (c) => {
  const principal = await authenticate(c);
  const body = ClaimDeviceBody.parse(await c.req.json());
  // The label comes from the browser's own User-Agent header when there is one, so "this is
  // the same kind of device" can't be claimed by typing a label.
  const ua = c.req.header('user-agent');
  const label = ua ? deviceLabel(ua) : body.label;
  const container = c.get('container');
  // The app's phone ID is kept only as a hash.
  const phoneHash = body.phoneKey ? await sha256Hex(`phone:${body.phoneKey.toLowerCase()}`) : null;
  const device = await container.account.claimDevice(principal, label, await cookieDeviceId(c), phoneHash);
  await setDeviceCookie(c, device.id);
  return c.json(await container.account.me(principal, device.id));
});

meRoutes.get('/me', async (c) => {
  const { principal, deviceId } = await requireLive(c);
  return c.json(await c.get('container').account.me(principal, deviceId));
});

meRoutes.patch('/me', async (c) => {
  const { principal, deviceId } = await requireLive(c);
  await throttle(c, 'profile', principal.userId);
  const { fullName } = UpdateProfileBody.parse(await c.req.json());
  const container = c.get('container');
  await container.account.updateName(principal, fullName);
  return c.json(await container.account.me(principal, deviceId));
});

meRoutes.put('/me/email', async (c) => {
  const { principal, deviceId } = await requireLive(c);
  await throttle(c, 'profile', principal.userId);
  const { emailOptIn } = EmailPrefsBody.parse(await c.req.json());
  const container = c.get('container');
  await container.account.setEmailOptIn(principal, emailOptIn);
  return c.json(await container.account.me(principal, deviceId));
});

meRoutes.delete('/me/devices/:id', async (c) => {
  const principal = await authenticate(c);
  await throttle(c, 'devices', principal.userId);
  const container = c.get('container');
  const deviceId = await cookieDeviceId(c);
  await container.account.assertCanManageDevices(principal, deviceId);
  await container.account.removeDevice(principal, c.req.param('id'), deviceId);
  return c.json(await container.account.me(principal, deviceId));
});

/** Before picking a device to sign out: is the student's one free (instant) switch still there? */
meRoutes.get('/me/device-switch', async (c) => {
  const principal = await authenticate(c);
  return c.json(await c.get('container').account.switchInfo(principal));
});

/** Signing out on this device: the app lets go of the phone, so anyone can sign in on it next. */
meRoutes.post('/me/sign-out', async (c) => {
  const principal = await authenticate(c);
  await c.get('container').account.signedOutHere(principal, await cookieDeviceId(c));
  return c.json({ ok: true });
});

meRoutes.post('/me/devices/:id/cancel-removal', async (c) => {
  const principal = await authenticate(c);
  await throttle(c, 'devices', principal.userId);
  const container = c.get('container');
  const deviceId = await cookieDeviceId(c);
  await container.account.assertCanManageDevices(principal, deviceId);
  await container.account.cancelDeviceRemoval(principal, c.req.param('id'));
  return c.json(await container.account.me(principal, deviceId));
});

meRoutes.get('/me/shelf', async (c) => {
  const { principal } = await requireLive(c);
  return c.json(await c.get('container').shelf.list(principal));
});
