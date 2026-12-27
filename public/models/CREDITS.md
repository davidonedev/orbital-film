# Modelos 3D do simulador

## volvo-s90.glb (exibido como "Sedã")
"Volvo S90 Recharge (Free)" por lazercar (https://sketchfab.com/3d-models/volvo-s90-recharge-free-9462b07c10244fd4a28d86846dc9e3a9),
licença CC BY 4.0 (http://creativecommons.org/licenses/by/4.0/). Modificado: marcas removidas, materiais alterados, malha otimizada.
Conversão documentada em models-3d/Volvo S90/web/LEIA-ME.md.

## suv.glb (exibido como "SUV")
"MMC Generic Small SUV Car" por MMC Works (https://sketchfab.com/3d-models/mmc-generic-small-suv-car-5db696c6ed5d4bdc87905c1040fa072a),
licença CC BY 4.0 (http://creativecommons.org/licenses/by/4.0/). Modificado: pintura prata, faróis e lanternas refeitos, texturas otimizadas.
Desenho genérico, sem marca. Conversão em models-3d/mmc_generic_small_suv_car/web/export_suv.py.

## Adicionar outro carro
Use só modelos cuja licença permita uso comercial (CC BY, CC0 ou licença comercial comprada).
Licenças "NC" (não comercial) não servem, nem com alterações: o modelo alterado continua sob a mesma licença.
Remova emblemas, logotipos e letreiros e exiba o carro com nome genérico.

1. Coloque a pasta do modelo em models-3d/ e gere o .glb:
   npx @gltf-transform/cli optimize models-3d/<pasta>/scene.gltf public/models/<nome>.glb --compress draco --texture-compress webp --texture-size 1024 --join false --flatten false --simplify false --instance false --palette false
2. Acrescente o carro em src/lib/model3d.js (nome, arquivo e crédito).
3. Rode `npm run dev` e abra o console: a linha "[simulador] vidros" mostra quantos vidros foram achados.
   Se o carro aparecer de ré, use `flip: true` no item dele.
