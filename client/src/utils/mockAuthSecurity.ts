export interface MockPasswordCredential {
  passwordSalt: string
  passwordHash: string
}

export interface StoredMockUser extends MockPasswordCredential {
  id: string
  name: string
  email: string
}

const PBKDF2_ITERATIONS = 100_000

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
}

function fromHex(value: string): Uint8Array<ArrayBuffer> {
  if (!/^(?:[0-9a-f]{2})+$/i.test(value)) {
    throw new Error('Invalid mock password credential.')
  }
  return new Uint8Array(value.match(/.{2}/g)!.map((byte) => Number.parseInt(byte, 16)))
}

async function derivePasswordHash(
  password: string,
  salt: Uint8Array<ArrayBuffer>,
): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  )
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: PBKDF2_ITERATIONS },
    key,
    256,
  )
  return toHex(new Uint8Array(bits))
}

export function isMockApiEnabled(mode: string, setting?: string): boolean {
  return mode !== 'production' && setting === 'true'
}

export function sanitizeMockUsers(value: unknown): StoredMockUser[] {
  if (!Array.isArray(value)) return []
  return value.flatMap((user: unknown) => {
    if (typeof user !== 'object' || user === null) return []
    const candidate = user as Record<string, unknown>
    if (
      typeof candidate.id !== 'string' ||
      typeof candidate.name !== 'string' ||
      typeof candidate.email !== 'string' ||
      typeof candidate.passwordSalt !== 'string' ||
      typeof candidate.passwordHash !== 'string'
    ) {
      return []
    }
    return [{
      id: candidate.id,
      name: candidate.name,
      email: candidate.email,
      passwordSalt: candidate.passwordSalt,
      passwordHash: candidate.passwordHash,
    }]
  })
}

export async function createMockPasswordCredential(
  password: string,
): Promise<MockPasswordCredential> {
  const salt = crypto.getRandomValues(new Uint8Array(16))
  return {
    passwordSalt: toHex(salt),
    passwordHash: await derivePasswordHash(password, salt),
  }
}

export async function verifyMockPassword(
  password: string,
  passwordSalt: string,
  expectedHash: string,
): Promise<boolean> {
  const actualHash = await derivePasswordHash(password, fromHex(passwordSalt))
  if (actualHash.length !== expectedHash.length) return false
  let difference = 0
  for (let index = 0; index < actualHash.length; index += 1) {
    difference |= actualHash.charCodeAt(index) ^ expectedHash.charCodeAt(index)
  }
  return difference === 0
}
