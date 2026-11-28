import EditionAutopsy from './EditionAutopsy';
import {currentHomeCloseout} from '../../lib/home-closeout';
export default function Autopsy(){return <EditionAutopsy name='Sunday Crew' autopsy={currentHomeCloseout('sunday-crew')?.autopsy}/>;}

