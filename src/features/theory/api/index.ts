// Facade: re-export from implementation file
export type { Key } from '../lib/roman';
export { toChord, toRoman, literalFromRoman } from './impl.tsx';

// Render a Roman token with caret-based extensions as <sup>, e.g., "V^7" => ["V", <sup>7</sup>]
// Keeps "/" secondary symbols as text; small superscript size preserved via text-xs
import React from 'react'

export function renderToken(token: string): React.ReactNode {
	if (!token) return ''
	const re = /\^(.+?)(?=\s|$|\/)/g
	const parts: Array<string | React.ReactElement> = []
	let last = 0
	let m: RegExpExecArray | null
	while ((m = re.exec(token)) !== null) {
		const start = m.index
		const end = start + m[0].length
		if (start > last) parts.push(token.slice(last, start))
		const ext = m[1]
		parts.push(React.createElement('sup', { key: parts.length, className: 'text-xs' }, ext))
		last = end
	}
	if (last < token.length) parts.push(token.slice(last))
	return parts.length ? parts : token
}
