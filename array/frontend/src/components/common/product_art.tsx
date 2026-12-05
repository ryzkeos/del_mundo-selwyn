"use client";
import { useEffect, useState } from "react";
import { product_image_src } from "@/services/api_service";
import { Icon } from "./icon";

const TONES = ["info", "success", "warning", "accent"] as const;

export function ProductArt({ id, name, version }: { id: number; name: string; version: string | null }) {
  const [failed, set_failed] = useState(false);
  useEffect(() => set_failed(false), [version]);
  if (version && !failed) return <img className="poster_img" src={product_image_src(id, version)} alt={name} onError={() => set_failed(true)} />;
  return <div className={`poster_art poster_art_${TONES[id % TONES.length]}`} role="img" aria-label={name}><Icon name="milk" size={36} /></div>;
}
