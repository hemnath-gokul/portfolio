import { inventory } from './inventory'
import { loan } from './loan'
import { pedestrians } from './pedestrians'
import { sleep } from './sleep'
import { student } from './student'

// One exhibit for each project, named after its id. An exhibit is built around its place on the
// walk. It returns how the camera sees it, as the start and end of [camera, point looked at],
// and how it moves: `k` runs from 0 to 1 while the visitor is there, and `near` from -1 to 2
// including the way in and out.
export const STATIONS = { inventory, sleep, pedestrians, loan, student }
