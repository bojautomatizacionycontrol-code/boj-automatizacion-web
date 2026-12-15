import { configure } from "./tia.js";
import { httpAdapter } from "../server/tia/service.js";

// Product identity is determined by this server route, never by a submitted account or SKU.
export default httpAdapter(configure(process.env, fetch, "solidworks"));
