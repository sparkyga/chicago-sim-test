import type { Game } from '../../game/game';
import { rows } from './racine-kit';
import { LOTS as lakewood } from './racine-lakewood';
import { LOTS as more } from './racine-more';
import { LOTS as sheffield } from './racine-sheffield';
import { LOTS as southport } from './racine-southport';

/** Southport, Lakewood, Sheffield, Racine and Ashland, where no other part has them: houses drawn whole after pictures of the street, see world/book/racine.ts for their pages. */
export function racine(g: Game) { rows(g, southport); rows(g, lakewood); rows(g, sheffield); rows(g, more); }
