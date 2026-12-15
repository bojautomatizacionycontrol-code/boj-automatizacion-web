import { makeCourseHandler } from "./tia-delivery.js";

export function makeHandler(env,fetchImpl=fetch) {
  return makeCourseHandler(env,"solidworks",fetchImpl);
}

export default makeHandler(process.env);
