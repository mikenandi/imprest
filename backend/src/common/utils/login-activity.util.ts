import * as moment from 'moment';
import { LoginStatusEnum } from 'prisma/generated/prisma/enums';
import { UAParser } from 'ua-parser-js';

export interface DeviceInfo {
  device: string;
  client: string;
}

export function parseDevice(userAgent?: string): DeviceInfo {
  const parser = new UAParser(userAgent);
  const result = parser.getResult();

  // Android (OkHttp)
  if (userAgent?.toLowerCase().includes('okhttp')) {
    return { device: 'Android device', client: 'Android app (OkHttp)' };
  }
  // iPhone / iOS
  if (result.os.name === 'iOS') {
    return { device: 'iPhone', client: result.browser.name ?? 'iOS App' };
  }
  // Web / Desktop / Laptop
  return {
    device: result.device.type ?? 'Desktop',
    client: `${result.browser.name ?? 'Browser'} ${result.browser.version ?? ''}`,
  };
}

export function buildLoginMessage(
  action: string,
  userAgent?: string,
  ip?: string,
): string {
  console.log(
    'Building login message with action:',
    action,
    'userAgent:',
    userAgent,
    'ip:',
    ip,
  );

  // @ts-ignore
  const today = moment();

  const time = today.format('LLLL');
  console.log('Formatted time:', time);
  const { device, client } = parseDevice(userAgent);

  return `${action} on ${time} from ${device} using ${client}. IP address: ${ip}`;
}

export function getLoginStatus(action: string): LoginStatusEnum {
  return action.toLowerCase().includes('failed')
    ? LoginStatusEnum.success
    : LoginStatusEnum.failure;
}
