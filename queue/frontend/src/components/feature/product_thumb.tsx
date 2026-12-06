import { useEffect, useState } from "react";
import { API_BASE } from "@/config/app_config";

interface ProductThumbProps {
  id: number;
  name: string;
  image_version: number;
  size?: string;
}

export function ProductThumb({ id, name, image_version, size }: ProductThumbProps) {
  const [failed, set_failed] = useState(false);

  useEffect(() => {
    set_failed(false);
  }, [id, image_version]);

  return (
    <span className="product_thumb" style={size ? ({ "--thumb_size": size } as React.CSSProperties) : undefined} aria-hidden="true">
      {image_version > 0 && !failed ? <img src={`${API_BASE}/products/${id}/image?v=${image_version}`} alt="" loading="lazy" onError={() => set_failed(true)} /> : <span className="product_thumb_letter">{name.charAt(0).toUpperCase()}</span>}
    </span>
  );
}
