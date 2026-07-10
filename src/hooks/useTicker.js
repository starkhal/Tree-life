import { useEffect, useReducer } from 'react';

// Force un re-render à intervalle régulier, indépendamment de l'état global.
// Utilisé par les vues dont l'affichage dépend du temps réel (agriculture,
// expéditions) mais qui ne modifient pas le state : depuis que le TICK global
// se met en veille au repos, elles ont besoin de leur propre horloge pour
// animer barres de progression et compte-à-rebours.
export function useTicker(intervalMs = 500) {
  const [, tick] = useReducer(c => c + 1, 0);
  useEffect(() => {
    const t = setInterval(tick, intervalMs);
    return () => clearInterval(t);
  }, [intervalMs]);
}
