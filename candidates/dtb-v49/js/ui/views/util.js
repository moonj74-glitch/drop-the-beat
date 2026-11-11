import { app } from '../app.js';
import { allNames } from '../../core/workspace.js';
export { clone } from '../../core/model.js';

export const allNamesSafe = () => (app.ws ? allNames(app.ws) : []);
