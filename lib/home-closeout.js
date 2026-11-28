import release from '../data/week11-home-closeout.json';
import {selectHomeCloseout} from './select-home-closeout.mjs';

export function currentHomeCloseout(edition) {
  return selectHomeCloseout(release, edition);
}

