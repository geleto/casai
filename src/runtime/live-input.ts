import { ValidationError } from '../errors.js';
import { isWebStream } from './web-input.js';

// Compatible copies in this realm share original-object ownership, including source and package exports.
const registry = Symbol.for('casai.live-input.handed-off');
const realm = globalThis as typeof globalThis & { [registry]?: WeakSet<object> };
const consumed = realm[registry] ??= new WeakSet();

const nodeStream = typeof process !== 'undefined' && typeof process.getBuiltinModule === 'function'
	? process.getBuiltinModule('node:stream') : undefined;

function nodeReadable(source: unknown) {
	return nodeStream && source instanceof nodeStream.Readable ? source : undefined;
}

export function isNodeReadable(source: unknown): boolean {
	return nodeReadable(source) !== undefined;
}

/** The caller checks availability just before handoff. A synchronous native rejection keeps the source reusable. */
export function inputClaim(source: object, singleUse = true, onAccept?: () => void) {
	let accepted = false;
	function checkIdentity() {
		if (!accepted && consumed.has(source)) throw new ValidationError('This input has already been handed off for consumption. Supply a fresh source.');
	}
	return {
		get accepted() { return accepted; },
		check() {
			checkIdentity();
			const node = nodeReadable(source);
			if (!accepted && node && (node.readableFlowing || node.readableEnded || node.destroyed || node.errored || nodeStream!.Readable.isDisturbed(node))) throw new ValidationError('Supply a fresh, unread, non-flowing Node Readable.');
			if (!accepted && isWebStream(source) && source.locked) throw new ValidationError('This input is locked by another reader. Release it before handing it off.');
		},
		accept() {
			if (accepted) return;
			checkIdentity();
			onAccept?.();
			if (singleUse) consumed.add(source);
			accepted = true;
		},
	};
}
