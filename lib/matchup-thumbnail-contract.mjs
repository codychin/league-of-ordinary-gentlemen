// Matchup cards are an editorial format, not generic video posters.
// teamIds are ordered to match the displayed left/right franchises. Select
// each portrait from the matching week and edition's provider starter list.
const sides=['left','right'];
const cdn='https://a.espncdn.com/i/headshots/nfl/players/full/';
export function matchupThumbnail(row){
 const art=row?.thumbnail;
 if(art?.format!=='matchup-pair-v1'||!Array.isArray(row.teamIds)||row.teamIds.length!==2||
    row.teamIds.some(id=>!Number.isSafeInteger(id)||id<=0)||row.teamIds[0]===row.teamIds[1])return null;
 if(sides.some((side,i)=>{
   const item=art[side];
   return !item||item.teamId!==row.teamIds[i]||typeof item.player!=='string'||!item.player.trim()||
    typeof item.espnId!=='string'||!/^\d{4,9}$/.test(item.espnId);
 })||art.left.espnId===art.right.espnId)return null;
 return Object.fromEntries(sides.map(side=>[side,{...art[side],src:cdn+art[side].espnId+'.png'}]));
}
