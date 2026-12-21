import { z } from "zod";

// Zod compiles parsers with `new Function` when it can. Our content security policy forbids that, and
// even the attempt is reported in the browser console, so forms import Zod from here.
z.config({ jitless: true });

export { z };
