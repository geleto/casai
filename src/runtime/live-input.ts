import { ValidationError } from '../errors.js';
import { isWebStream } from './web-input.js';

const consumed = new WeakSet();

/** The caller checks availability just before handoff. A synchronous native rejection keeps the source reusable. */
export function inputClaim(source: object, singleUse = true) {
	let accepted = false;
	function checkIdentity() {
		if (!accepted && consumed.has(source)) throw new ValidationError('This input has already been handed off for consumption. Supply a fresh source.');
	}
	return {
		get accepted() { return accepted; },
		check() {
			checkIdentity();
			if (!accepted && isWebStream(source) && source.locked) throw new ValidationError('This input is locked by another reader. Release it before handing it off.');
		},
		accept() {
			checkIdentity();
			if (singleUse) consumed.add(source);
			accepted = true;
		},
	};
}
