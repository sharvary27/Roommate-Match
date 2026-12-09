import { promisify } from 'util';
import { randomBytes, scrypt as _scrypt, timingSafeEqual } from 'crypto';

const scrypt = promisify(_scrypt) as (
  secret: string,
  salt: string,
  keylen: number,
) => Promise<Buffer>;

export async function hashSecret(plain : string) : Promise<string>{
    const salt = randomBytes(16).toString('hex');
    const hash = (await scrypt(plain, salt, 64)) as Buffer;
    return `${salt}:${hash.toString('hex')}`;
}

export async function verifySecret(plain: string, stored: string): Promise<boolean> {
  const [salt, hashHex] = stored.split(':');
  const hash = await scrypt(plain, salt, 64);
  return timingSafeEqual(hash, Buffer.from(hashHex, 'hex'));
}