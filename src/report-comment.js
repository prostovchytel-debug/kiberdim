// Student API responses already omit comments that the teacher has hidden.
export function commentBadge(result,{teacher=false}={}){
 if(typeof result?.teacherComment!=='string'||!result.teacherComment.trim())return '';
 const label=teacher?(result.commentVisible?'Ваш коментар доступний учню':'Ваш коментар прихований від учня'):'Є коментар учителя';
 return `<span class="report-comment-badge" role="img" aria-label="${label}" title="${label}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 15a3 3 0 0 1-3 3H9l-5 3V6a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3Z"/><path d="M8 8h8M8 12h5"/></svg></span>`;
}
