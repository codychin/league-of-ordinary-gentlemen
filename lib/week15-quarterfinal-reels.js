import {writers} from '../app/articles/writers';
import entries from '../data/week15-quarterfinal-reels.json';
import {matchupThumbnail} from './matchup-thumbnail-contract.mjs';

const exactPairs = {'loog':['2:5','4:9'],'sunday-crew':['1:4','2:9'],'doge':['2:9','6:12']};
const pair=r=>r.teamIds?.slice().sort((a,b)=>a-b).join(':');

export function week15QuarterfinalReels(edition){
 const expected=exactPairs[edition];
 if(!expected)return [];
 const selected=entries.filter(r=>r.edition===edition);
 if(selected.length!==2 || !expected.every(p=>selected.some(r=>pair(r)===p)) ||
    selected.some(r=>r.week!==15||r.season!==2026||!/^[a-f0-9]{32}$/.test(r.id)||!writers[r.writer]||!matchupThumbnail(r)) ||
    new Set(entries.map(r=>r.id)).size!==entries.length) return [];
 return selected.map(r=>({...r,correspondent:writers[r.writer].name,avatar:writers[r.writer].image,matchupPortraits:matchupThumbnail(r)}));
}
