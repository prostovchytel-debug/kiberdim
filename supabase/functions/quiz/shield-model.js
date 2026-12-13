// Per-session protection preferences. Legacy sessions retain copy protection.
export function shieldSettings(data){const s=data?.shield;return {copy:s?.copy!==false,paste:s?.paste===true,fullscreen:s?.fullscreen===true};}
export function activeAttempt(p,review=false){return !!p&&!p.stopped&&(!p.done||review)&&(['active','paused'].includes(p.status)||!!review);}
export function pasteShortcut(e){if(e.altKey||e.isComposing)return false;return Boolean(((e.ctrlKey||e.metaKey)&&(['v','м'].includes(String(e.key||'').toLowerCase())||e.code==='KeyV'))||(e.shiftKey&&!e.ctrlKey&&!e.metaKey&&e.key==='Insert'));}
