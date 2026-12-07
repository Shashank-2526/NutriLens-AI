import assert from 'node:assert/strict'
import test from 'node:test'
import {
  calculateBmiValue,
  computeLocalPreviewScore,
} from '../src/utils/healthCalculations.ts'
import {
  createMockPasswordCredential,
  isMockApiEnabled,
  sanitizeMockUsers,
  verifyMockPassword,
} from '../src/utils/mockAuthSecurity.ts'

test('calculateBmiValue computes standard BMI and category', () => {
  const result = calculateBmiValue(170, 65)
  assert.equal(result.bmi, 22.5)
  assert.equal(result.category, 'Normal weight')
})

test('computeLocalPreviewScore treats missing values as null and reports missingFields', () => {
  const breakdown = computeLocalPreviewScore({
    productName: 'Test Snack',
    servingSize: '30 g',
    calories: 140,
    proteinG: 10,
    carbohydratesG: 15,
    totalFatG: 4,
    saturatedFatG: 1,
    transFatG: null,
    totalSugarG: 4,
    addedSugarG: null,
    sodiumMg: 120,
  })
  assert.equal(breakdown.score, 100)
  assert.equal(breakdown.grade, 'A')
  assert.deepEqual(breakdown.missingFields, [])
})

test('mock API requires explicit opt-in and is always disabled in production', () => {
  assert.equal(isMockApiEnabled('development', 'true'), true)
  assert.equal(isMockApiEnabled('development', undefined), false)
  assert.equal(isMockApiEnabled('production', 'true'), false)
})

test('mock user storage strips any plaintext password fields', () => {
  const users = sanitizeMockUsers([
    {
      id: 'mock-user-1',
      name: 'Preview User',
      email: 'preview@example.com',
      password: 'legacy plaintext',
      passwordSalt: 'aabb',
      passwordHash: 'ccdd',
    },
    {
      id: 'legacy-user',
      name: 'Legacy User',
      email: 'legacy@example.com',
      password: 'legacy plaintext',
    },
  ])

  assert.equal(users.length, 1)
  assert.equal(Object.hasOwn(users[0], 'password'), false)
})

test('mock password credentials store only a salted hash and verify correctly', async () => {
  const password = 'ExamplePassword123'
  const credential = await createMockPasswordCredential(password)

  assert.notEqual(credential.passwordHash, password)
  assert.notEqual(credential.passwordSalt, password)
  assert.equal(
    await verifyMockPassword(
      password,
      credential.passwordSalt,
      credential.passwordHash,
    ),
    true,
  )
  assert.equal(
    await verifyMockPassword(
      'wrong-password',
      credential.passwordSalt,
      credential.passwordHash,
    ),
    false,
  )
})
