import EditionAutopsy from './EditionAutopsy';
import {currentHomeCloseout} from '../../lib/home-closeout';
export default function Autopsy(){return <EditionAutopsy name='LOOG' autopsy={currentHomeCloseout('loog')?.autopsy}/>;}

