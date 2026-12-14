import { register, boot } from './core/app.js';
import petals from './modules/petals.js';
import cards from './modules/cards.js';
import rsvp from './modules/rsvp.js';

register('cards', cards);
register('petals', petals);
register('rsvp', rsvp);
boot();
