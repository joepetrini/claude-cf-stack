/**
 * Whether two secrets match, in a time that doesn't depend on how much of them matches, so the
 * key can't be guessed one character at a time. Both are hashed first so their lengths can differ.
 */
export async function sameSecret(given: string, expected: string): Promise<boolean> {
	const bytes = new TextEncoder()
	const [a, b] = await Promise.all([
		crypto.subtle.digest('SHA-256', bytes.encode(given)),
		crypto.subtle.digest('SHA-256', bytes.encode(expected)),
	])
	return crypto.subtle.timingSafeEqual(a, b)
}
