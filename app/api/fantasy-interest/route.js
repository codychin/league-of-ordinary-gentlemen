import {handleFantasyInterest} from '../../../lib/fantasy-interest.mjs';

export const runtime='nodejs';
export async function POST(request){return handleFantasyInterest(request);}
