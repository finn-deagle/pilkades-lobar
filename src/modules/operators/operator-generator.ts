import { createHash, randomBytes, randomInt } from 'node:crypto';
import bcrypt from 'bcryptjs';

export interface GeneratedTpsCredential {
  district_name: string;
  village_id: string;
  village_name: string;
  tps_number: number;
  full_name: string;
  operator_code: string;
  pin: string;
  username: string;
  password: string;
  magic_token: string;
}

export interface PreparedOperatorInsert {
  credential: GeneratedTpsCredential;
  row: {
    full_name: string;
    village_id: string;
    tps_number: number;
    username: string;
    password_hash: string;
    operator_code: string;
    pin_hash: string;
    magic_token_hash: string;
    is_active: boolean;
  };
}

const PASS_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';

export function slugifyVillageCode(name: string, maxLen = 14): string {
  const clean = name
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]/g, '')
    .toUpperCase();
  return (clean || 'DESA').slice(0, maxLen);
}

export function slugifyUsernamePart(name: string, maxLen = 18): string {
  const clean = name
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '.')
    .replace(/^\.+|\.+$/g, '');
  return (clean || 'desa').slice(0, maxLen);
}

function randomSixDigitPin(): string {
  return String(randomInt(100000, 1000000));
}

function randomPassword(length = 8): string {
  let out = '';
  for (let i = 0; i < length; i += 1) {
    out += PASS_CHARS[randomInt(0, PASS_CHARS.length)];
  }
  return out;
}

export async function buildTpsOperatorCredentials(params: {
  districtName: string;
  villageId: string;
  villageName: string;
  tpsNumber: number;
  existingCodes: Set<string>;
  existingUsernames: Set<string>;
  bcryptCost?: number;
}): Promise<PreparedOperatorInsert> {
  const {
    districtName,
    villageId,
    villageName,
    tpsNumber,
    existingCodes,
    existingUsernames,
    bcryptCost = 10,
  } = params;

  const tpsPad = String(tpsNumber).padStart(2, '0');
  const baseCode = `OP-${slugifyVillageCode(villageName, 12)}-${tpsPad}`;
  let operatorCode = baseCode.slice(0, 30);
  let codeAttempt = 1;
  while (existingCodes.has(operatorCode)) {
    const suffix = String(codeAttempt++);
    operatorCode = `${baseCode.slice(0, 29 - suffix.length)}-${suffix}`;
  }
  existingCodes.add(operatorCode);

  const baseUser = `tps${tpsNumber}.${slugifyUsernamePart(villageName, 20)}`;
  let username = baseUser.slice(0, 60);
  let userAttempt = 1;
  while (existingUsernames.has(username)) {
    const suffix = String(userAttempt++);
    username = `${baseUser.slice(0, 58 - suffix.length)}.${suffix}`;
  }
  existingUsernames.add(username);

  const pin = randomSixDigitPin();
  const password = randomPassword(8);
  const magicToken = randomBytes(24).toString('hex');

  const [passwordHash, pinHash] = await Promise.all([
    bcrypt.hash(password, bcryptCost),
    bcrypt.hash(pin, bcryptCost),
  ]);
  const magicTokenHash = createHash('sha256').update(magicToken).digest('hex');

  const fullName = `Operator ${villageName} TPS ${tpsNumber}`;

  return {
    credential: {
      district_name: districtName,
      village_id: villageId,
      village_name: villageName,
      tps_number: tpsNumber,
      full_name: fullName,
      operator_code: operatorCode,
      pin,
      username,
      password,
      magic_token: magicToken,
    },
    row: {
      full_name: fullName,
      village_id: villageId,
      tps_number: tpsNumber,
      username,
      password_hash: passwordHash,
      operator_code: operatorCode,
      pin_hash: pinHash,
      magic_token_hash: magicTokenHash,
      is_active: true,
    },
  };
}
