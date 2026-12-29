import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dequantize } from '@gltf-transform/functions';
import { MeshoptDecoder } from 'meshoptimizer';
import sharp from 'sharp';
await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
const A = { 2: '02-nova-roma-330', 3: '03-konstantinopolis-1453' };
for (const k of process.argv.slice(2)) {
  const d = await io.read(`/home/user/istanbul-3d/production/codex/${A[k[0]]}/${k}/${k}-yakin.glb`);
  await d.transform(dequantize());
  for (const e of d.getRoot().listExtensionsUsed()) if (/meshopt|webp/i.test(e.extensionName)) { if (/webp/i.test(e.extensionName)) for (const t of d.getRoot().listTextures()) { t.setImage(await sharp(t.getImage()).jpeg({ quality: 92 }).toBuffer()).setMimeType('image/jpeg'); } e.dispose(); }
  await io.write(`/tmp/claude-0/s/969133187272/scratchpad/pantok/kay/${k}.glb`, d); console.log(k, d.getRoot().listTextures().map((t) => t.getMimeType()));
}
