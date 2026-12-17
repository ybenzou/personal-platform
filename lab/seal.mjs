import {importRun} from './archive.mjs';
import assert from 'node:assert/strict';
const id=process.argv[2];
assert(['md-001','site-001'].includes(id));
importRun('.private/'+id,'archive/'+id);
