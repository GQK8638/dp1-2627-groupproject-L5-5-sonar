import { useEffect, useState } from "react";
import { FaMedal, FaTrophy } from "react-icons/fa";
import api from "../services/api";
import "./achievementCatalog.css";

const metricLabels = {
    GAMES_PLAYED: "Partidas jugadas",
    GAMES_WON: "Partidas ganadas",
};

export default function AchievementCatalog() {
    const [achievements, setAchievements] = useState(null);
    const [error, setError] = useState(false);

    useEffect(() => {
        const controller = new AbortController();
        api.get("/achievements", { signal: controller.signal })
            .then(({ data }) => {
                if (!controller.signal.aborted) setAchievements(data);
            })
            .catch(() => {
                if (!controller.signal.aborted) setError(true);
            });
        return () => controller.abort();
    }, []);

    return (
        <section className="achievement-catalog">
            <h1><FaTrophy aria-hidden="true" /> Catálogo de logros</h1>
            {error ? <p role="alert">No se ha podido cargar el catálogo de logros.</p>
                : achievements === null && <p role="status">Cargando logros…</p>}
            {achievements?.length === 0 && <p>Todavía no hay logros disponibles.</p>}
            {achievements?.map(({ id, name, description, metric, threshold }) => (
                <details key={id} className="achievement-card">
                    <summary>
                        <FaMedal aria-hidden="true" />
                        <strong>{name}</strong>
                        <span>{metricLabels[metric]} · {threshold}</span>
                    </summary>
                    <p>{description}</p>
                </details>
            ))}
        </section>
    );
}
