# Modelos 3D do simulador

## Modelos

Todos por Ddiaz Design (https://sketchfab.com/ddiaz-design), licença CC-BY-NC-SA-4.0
(http://creativecommons.org/licenses/by-nc-sa/4.0/). Versões otimizadas (Draco + WebP 1024px) dos originais em models-3d/.

| Arquivo | Modelo | Fonte |
|---|---|---|
| golf-r32.glb | 2002 Volkswagen Golf R32 Mk4 | https://sketchfab.com/3d-models/2002-volkswagen-golf-r32-mk4-57fa4f06ba3e4eb09572796a4d76f546 |
| vw-virtus.glb | 2021 Volkswagen Virtus 1.6 MSI Highline | https://sketchfab.com/3d-models/2021-volkswagen-virtus-16-msi-highline-328ee7248bac40f1a4b11b30cface7aa |
| byd-dolphin.glb | 2024 BYD Dolphin | https://sketchfab.com/3d-models/2024-byd-dolphin-e8f3cf54c0e545b1b290d7a55ca77fca |
| byd-seagull.glb | 2024 BYD Seagull | https://sketchfab.com/3d-models/2024-byd-seagull-7ffd92188fcd43429545e5e0b12c416c |
| byd-seal-u.glb | 2024 BYD Seal U DM-i | https://sketchfab.com/3d-models/2024-byd-seal-u-dm-i-e3a2ef09dcc547ccafe1687328ec05f0 |

ATENÇÃO: a licença NÃO permite uso comercial. Para publicar no site da empresa, obtenha licença comercial do autor ou troque os modelos.

## Adicionar outro carro
1. Coloque a pasta do modelo em models-3d/ e gere o .glb:
   npx @gltf-transform/cli optimize models-3d/<pasta>/scene.gltf public/models/<nome>.glb --compress draco --texture-compress webp --texture-size 1024 --join false --flatten false --simplify false --instance false --palette false
2. Acrescente o carro em src/lib/model3d.js (nome, arquivo e crédito).
3. Rode `npm run dev` e abra o console: a linha "[simulador] vidros" mostra quantos vidros foram achados.
   Se o carro aparecer de ré, use `flip: true` no item dele.
