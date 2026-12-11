// import "dotenv/config";
// import { createHash } from "node:crypto";
// import { mkdir, writeFile } from "node:fs/promises";
// import path from "node:path";
// import { inflateRawSync } from "node:zlib";
// import bcrypt from "bcrypt";
// import prisma from "../src/config/prisma";

// const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD;
// const CITIZEN_PASSWORD = process.env.SEED_CITIZEN_PASSWORD;
// const MICAEL_EMAIL = "lienoumicael@gmail.com";
// const MICAEL_PASSWORD = process.env.SEED_MICAEL_PASSWORD;
// const COMMUNE_COUNT = 360;
// const INITIAL_CITIZEN_COUNT = 20;
// const ADDITIONAL_CITIZEN_COUNT = 20;
// const CITIZEN_COUNT = INITIAL_CITIZEN_COUNT + ADDITIONAL_CITIZEN_COUNT;
// const REPORT_COUNT = 80;
// const UPLOAD_DIRECTORY = path.resolve("uploads", "signalement");
// // OCHA/INC Admin 3 data (360 arrondissements), CC BY-IGO 3.0; these are demo Commune rows, not a verified council roster.
// const ADMIN_BOUNDARIES_URL =
//   "https://data.humdata.org/dataset/b13f08ef-92ee-4446-9b0a-e219f5c25415/resource/2248ac6d-9675-47de-90d3-1e7ce6e601b1/download/cmr_admin_boundaries.geojson.zip";

// const categories = [
//   "Voirie et routes",
//   "Déchets et propreté",
//   "Éclairage public",
//   "Assainissement et drainage",
//   "Eau potable",
//   "Espaces verts",
//   "Bâtiments publics",
//   "Occupation du domaine public",
//   "Nuisances sonores",
//   "Mobilier urbain",
//   "Hygiène et salubrité",
//   "Sécurité des infrastructures",
// ] as const;

// const additionalCitizenProfiles = [
//   { first_name: "Aïcha", last_name: "Tchoumi", email: "aicha.tchoumi@demo.allomairie.test" },
//   { first_name: "Samuel", last_name: "Mballa", email: "samuel.mballa@demo.allomairie.test" },
//   { first_name: "Mireille", last_name: "Ngono", email: "mireille.ngono@demo.allomairie.test" },
//   { first_name: "Patrick", last_name: "Nguema", email: "patrick.nguema@demo.allomairie.test" },
//   { first_name: "Grâce", last_name: "Fotso", email: "grace.fotso@demo.allomairie.test" },
//   { first_name: "Stéphane", last_name: "Mbarga", email: "stephane.mbarga@demo.allomairie.test" },
//   { first_name: "Nadège", last_name: "Talla", email: "nadege.talla@demo.allomairie.test" },
//   { first_name: "Christiane", last_name: "Fomukong", email: "christiane.fomukong@demo.allomairie.test" },
//   { first_name: "Boris", last_name: "Njoya", email: "boris.njoya@demo.allomairie.test" },
//   { first_name: "Estelle", last_name: "Onana", email: "estelle.onana@demo.allomairie.test" },
//   { first_name: "Landry", last_name: "Kamga", email: "landry.kamga@demo.allomairie.test" },
//   { first_name: "Diane", last_name: "Abena", email: "diane.abena@demo.allomairie.test" },
//   { first_name: "Rodrigue", last_name: "Ewane", email: "rodrigue.ewane@demo.allomairie.test" },
//   { first_name: "Carine", last_name: "Tchinda", email: "carine.tchinda@demo.allomairie.test" },
//   { first_name: "Fabrice", last_name: "Muna", email: "fabrice.muna@demo.allomairie.test" },
//   { first_name: "Solange", last_name: "Nganou", email: "solange.nganou@demo.allomairie.test" },
//   { first_name: "Armand", last_name: "Biloa", email: "armand.biloa@demo.allomairie.test" },
//   { first_name: "Vanessa", last_name: "Mbappe", email: "vanessa.mbappe@demo.allomairie.test" },
//   { first_name: "Eric", last_name: "Tchoua", email: "eric.tchoua@demo.allomairie.test" },
//   { first_name: "Micael", last_name: "Lienou", email: MICAEL_EMAIL },
// ] as const;

// const reportTemplates = [
//   {
//     category: "Voirie et routes",
//     description:
//       "Données de démonstration : nid-de-poule signalé sur une voie. La photo est illustrative et ne documente pas un incident réel dans cette commune.",
//     image: "pothole-road.jpg",
//   },
//   {
//     category: "Voirie et routes",
//     description:
//       "Données de démonstration : chaussée endommagée à contrôler. La photo est illustrative et ne documente pas un incident réel dans cette commune.",
//     image: "pothole-road-2.jpg",
//   },
//   {
//     category: "Déchets et propreté",
//     description:
//       "Données de démonstration : dépôt d’ordures à vérifier par les services municipaux. La photo est illustrative et ne documente pas un incident réel dans cette commune.",
//     image: "waste-dump.jpg",
//   },
//   {
//     category: "Déchets et propreté",
//     description:
//       "Données de démonstration : accumulation de déchets à vérifier. La photo est illustrative et ne documente pas un incident réel dans cette commune.",
//     image: "waste-dump-2.jpg",
//   },
// ] as const;

// const demoStatuses = ["reçus", "en_cours", "resolus", "refusé"] as const;

// const demoImages = [
//   {
//     filename: "pothole-road.jpg",
//     url: "https://upload.wikimedia.org/wikipedia/commons/c/c7/Pothole_Big.jpg",
//     source: "https://commons.wikimedia.org/wiki/File:Pothole_Big.jpg",
//     attribution: "Uncl3dad, domaine public",
//   },
//   {
//     filename: "pothole-road-2.jpg",
//     url: "https://upload.wikimedia.org/wikipedia/commons/8/86/Pothole_in_Villeray%2C_Montr%C3%A9al.jpg",
//     source:
//       "https://commons.wikimedia.org/wiki/File:Pothole_in_Villeray,_Montr%C3%A9al.jpg",
//     attribution: "Miguel Tremblay, domaine public",
//   },
//   {
//     filename: "waste-dump.jpg",
//     url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7e/Garbage_dump_294A0043_S%C3%A3o_Vicente.jpg/960px-Garbage_dump_294A0043_S%C3%A3o_Vicente.jpg",
//     source:
//       "https://commons.wikimedia.org/wiki/File:Garbage_dump_294A0043_S%C3%A3o_Vicente.jpg",
//     attribution: "Christian Pirkl, CC BY-SA 4.0",
//   },
//   {
//     filename: "waste-dump-2.jpg",
//     url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/36/Garbage_dump_294A0062_S%C3%A3o_Vicente.jpg/960px-Garbage_dump_294A0062_S%C3%A3o_Vicente.jpg",
//     source:
//       "https://commons.wikimedia.org/wiki/File:Garbage_dump_294A0062_S%C3%A3o_Vicente.jpg",
//     attribution: "Christian Pirkl, CC BY-SA 4.0",
//   },
// ] as const;

// interface CommuneUnit {
//   pcode: string;
//   name: string;
// }

// interface GeoJsonFeature {
//   properties?: Record<string, unknown>;
// }

// function stableUuid(value: string): string {
//   const hash = createHash("sha256").update(value).digest("hex").slice(0, 32);
//   return `${hash.slice(0, 8)}-${hash.slice(8, 12)}-5${hash.slice(13, 16)}-a${hash.slice(17, 20)}-${hash.slice(20, 32)}`;
// }

// function deterministicInteger(seed: string, minimum: number, maximum: number) {
//   const value = createHash("sha256").update(seed).digest().readUInt32BE(0);
//   return minimum + (value % (maximum - minimum + 1));
// }

// function readZipEntry(archive: Buffer, targetName: string): Buffer {
//   const minimumOffset = Math.max(0, archive.length - 22 - 0xffff);
//   let endOfCentralDirectory = -1;

//   for (let offset = archive.length - 22; offset >= minimumOffset; offset -= 1) {
//     if (archive.readUInt32LE(offset) === 0x06054b50) {
//       endOfCentralDirectory = offset;
//       break;
//     }
//   }

//   if (endOfCentralDirectory < 0) {
//     throw new Error("Archive des limites administratives invalide.");
//   }

//   const entryCount = archive.readUInt16LE(endOfCentralDirectory + 10);
//   let entryOffset = archive.readUInt32LE(endOfCentralDirectory + 16);

//   for (let index = 0; index < entryCount; index += 1) {
//     if (archive.readUInt32LE(entryOffset) !== 0x02014b50) {
//       throw new Error("Index de l’archive des limites administratives invalide.");
//     }

//     const compressionMethod = archive.readUInt16LE(entryOffset + 10);
//     const compressedSize = archive.readUInt32LE(entryOffset + 20);
//     const filenameLength = archive.readUInt16LE(entryOffset + 28);
//     const extraLength = archive.readUInt16LE(entryOffset + 30);
//     const commentLength = archive.readUInt16LE(entryOffset + 32);
//     const localHeaderOffset = archive.readUInt32LE(entryOffset + 42);
//     const filename = archive
//       .subarray(entryOffset + 46, entryOffset + 46 + filenameLength)
//       .toString("utf8");

//     if (filename === targetName) {
//       if (archive.readUInt32LE(localHeaderOffset) !== 0x04034b50) {
//         throw new Error(`Entrée ${targetName} invalide dans l’archive.`);
//       }

//       const localFilenameLength = archive.readUInt16LE(localHeaderOffset + 26);
//       const localExtraLength = archive.readUInt16LE(localHeaderOffset + 28);
//       const dataOffset =
//         localHeaderOffset + 30 + localFilenameLength + localExtraLength;
//       const compressedData = archive.subarray(
//         dataOffset,
//         dataOffset + compressedSize,
//       );

//       if (compressionMethod === 0) return compressedData;
//       if (compressionMethod === 8) return inflateRawSync(compressedData);
//       throw new Error(`Compression ZIP non prise en charge : ${compressionMethod}.`);
//     }

//     entryOffset += 46 + filenameLength + extraLength + commentLength;
//   }

//   throw new Error(`Fichier ${targetName} absent de l’archive téléchargée.`);
// }

// function requiredProperty(properties: Record<string, unknown>, key: string) {
//   const value = properties[key];
//   return typeof value === "string" && value.trim() ? value.trim() : null;
// }

// async function loadCommunes(): Promise<CommuneUnit[]> {
//   const response = await fetch(ADMIN_BOUNDARIES_URL, {
//     signal: AbortSignal.timeout(60_000),
//   });
//   if (!response.ok) {
//     throw new Error(`Téléchargement des limites administratives : HTTP ${response.status}.`);
//   }

//   const archive = Buffer.from(await response.arrayBuffer());
//   const geoJson = JSON.parse(
//     readZipEntry(archive, "cmr_admin3_em.geojson").toString("utf8"),
//   ) as { features?: GeoJsonFeature[] };
//   const units = (geoJson.features ?? []).map(({ properties }) => {
//     if (!properties) throw new Error("Une unité administrative n’a pas d’attributs.");

//     const pcode = requiredProperty(properties, "adm3_pcode");
//     const name = requiredProperty(properties, "adm3_name");
//     if (!pcode || !name) {
//       throw new Error("Une unité administrative n’a pas de code ou de nom.");
//     }

//     return { pcode, name };
//   });

//   if (
//     units.length !== COMMUNE_COUNT ||
//     new Set(units.map(({ pcode }) => pcode)).size !== COMMUNE_COUNT ||
//     new Set(units.map(({ name }) => name)).size !== COMMUNE_COUNT
//   ) {
//     throw new Error(`La source doit contenir exactement ${COMMUNE_COUNT} unités distinctes.`);
//   }

//   return units;
// }

// async function downloadImages(): Promise<Map<string, string>> {
//   await mkdir(UPLOAD_DIRECTORY, { recursive: true });
//   const paths = new Map<string, string>();

//   for (const image of demoImages) {
//     let response: Response | undefined;
//     for (let attempt = 0; attempt < 4; attempt += 1) {
//       response = await fetch(image.url, {
//         headers: { "User-Agent": "AlloMairie-DemoSeed/1.0" },
//         signal: AbortSignal.timeout(30_000),
//       });
//       if (response.status !== 429 && response.status < 500) break;
//       if (attempt === 3) break;

//       const retryAfter = Number(response.headers.get("retry-after"));
//       const delay = Number.isFinite(retryAfter) && retryAfter > 0
//         ? Math.min(retryAfter * 1_000, 60_000)
//         : (attempt + 1) * 2_000;
//       await new Promise((resolve) => setTimeout(resolve, delay));
//     }

//     const contentType = response?.headers.get("content-type") ?? "";
//     if (!response?.ok || !contentType.startsWith("image/")) {
//       throw new Error(
//         `Téléchargement de l’image ${image.filename} impossible (HTTP ${response?.status ?? "inconnu"}).`,
//       );
//     }

//     const data = Buffer.from(await response.arrayBuffer());
//     if (data.length === 0 || data.length > 10 * 1024 * 1024) {
//       throw new Error(`Taille invalide pour l’image ${image.filename}.`);
//     }

//     await writeFile(path.join(UPLOAD_DIRECTORY, image.filename), data);
//     paths.set(image.filename, `/uploads/signalement/${image.filename}`);
//   }

//   return paths;
// }

// function requireSeedPasswords(): {
//   adminPassword: string;
//   citizenPassword: string;
//   micaelPassword: string;
// } {
//   if (!ADMIN_PASSWORD || !CITIZEN_PASSWORD || !MICAEL_PASSWORD) {
//     throw new Error(
//       "Définir les mots de passe SEED_ADMIN_PASSWORD, SEED_CITIZEN_PASSWORD et SEED_MICAEL_PASSWORD dans .env.",
//     );
//   }
//   if (ADMIN_PASSWORD.length < 12 || CITIZEN_PASSWORD.length < 12) {
//     throw new Error("Les mots de passe de seed doivent contenir au moins 12 caractères.");
//   }
//   if (ADMIN_PASSWORD === CITIZEN_PASSWORD) {
//     throw new Error("Utiliser des mots de passe différents pour les admins et les citoyens.");
//   }
//   if (MICAEL_PASSWORD.length < 8) {
//     throw new Error("Le mot de passe de Micael doit respecter le minimum de 8 caractères.");
//   }

//   return {
//     adminPassword: ADMIN_PASSWORD,
//     citizenPassword: CITIZEN_PASSWORD,
//     micaelPassword: MICAEL_PASSWORD,
//   };
// }

// async function main() {
//   const { adminPassword, citizenPassword, micaelPassword } = requireSeedPasswords();
//   const [adminPasswordHash, citizenPasswordHash, micaelPasswordHash, units] = await Promise.all([
//     bcrypt.hash(adminPassword, 12),
//     bcrypt.hash(citizenPassword, 12),
//     bcrypt.hash(micaelPassword, 12),
//     loadCommunes(),
//   ]);
//   const imagePaths = await downloadImages();

//   await prisma.commune.createMany({
//     data: units.map((unit, index) => ({
//       id: stableUuid(`commune:${unit.pcode}`),
//       nom: unit.name,
//       nom_ville: unit.name,
//       population: 2_500 + ((index * 7_919) % 450_000),
//     })),
//     skipDuplicates: true,
//   });

//   const communeRows = await prisma.commune.findMany({
//     where: { nom: { in: units.map(({ name }) => name) } },
//     select: { id: true, nom: true },
//   });
//   const communeIds = new Map(communeRows.map(({ id, nom }) => [nom, id]));
//   if (communeIds.size !== COMMUNE_COUNT) {
//     throw new Error("Impossible de retrouver les 360 communes après insertion.");
//   }

//   await prisma.categorie.createMany({
//     data: categories.map((nom) => ({
//       id: stableUuid(`categorie:${nom}`),
//       nom,
//     })),
//     skipDuplicates: true,
//   });
//   const categoryRows = await prisma.categorie.findMany({
//     where: { nom: { in: [...categories] } },
//     select: { id: true, nom: true },
//   });
//   const categoryIds = new Map(categoryRows.map(({ id, nom }) => [nom, id]));
//   if (categoryIds.size !== categories.length) {
//     throw new Error("Impossible de retrouver toutes les catégories de démonstration.");
//   }

//   await prisma.user.createMany({
//     data: units.map((unit, index) => ({
//       id: stableUuid(`admin:${unit.pcode}`),
//       first_name: "Administrateur",
//       last_name: unit.name,
//       email: `admin-${unit.pcode.toLowerCase()}@demo.allomairie.test`,
//       tel: `+237699${String(index + 1).padStart(6, "0")}`,
//       password: adminPasswordHash,
//       role: "admin",
//       communeId: communeIds.get(unit.name)!,
//     })),
//     skipDuplicates: true,
//   });

//   await prisma.user.createMany({
//     data: [
//       ...units.slice(0, INITIAL_CITIZEN_COUNT).map((unit, index) => ({
//         id: stableUuid(`citoyen:${String(index + 1).padStart(2, "0")}`),
//         first_name: "Citoyen",
//         last_name: `Démo ${String(index + 1).padStart(2, "0")}`,
//         email: `citoyen${String(index + 1).padStart(2, "0")}@demo.allomairie.test`,
//         tel: `+237688${String(index + 1).padStart(6, "0")}`,
//         password: citizenPasswordHash,
//         role: "citoyen" as const,
//         communeId: communeIds.get(unit.name)!,
//       })),
//       ...additionalCitizenProfiles.map((profile, index) => {
//         const citizenNumber = INITIAL_CITIZEN_COUNT + index + 1;
//         const unit = units[citizenNumber - 1];

//         return {
//           id: stableUuid(`citoyen:${String(citizenNumber).padStart(2, "0")}`),
//           first_name: profile.first_name,
//           last_name: profile.last_name,
//           email: profile.email,
//           tel: `+237687${String(citizenNumber).padStart(6, "0")}`,
//           password: profile.email === MICAEL_EMAIL ? micaelPasswordHash : citizenPasswordHash,
//           role: "citoyen" as const,
//           communeId: communeIds.get(unit.name)!,
//         };
//       }),
//     ],
//     skipDuplicates: true,
//   });

//   const micaelCommune = units[CITIZEN_COUNT - 1];
//   await prisma.user.upsert({
//     where: { email: MICAEL_EMAIL },
//     create: {
//       id: stableUuid(`citoyen:${String(CITIZEN_COUNT).padStart(2, "0")}`),
//       first_name: "Micael",
//       last_name: "Lienou",
//       email: MICAEL_EMAIL,
//       tel: `+237687${String(CITIZEN_COUNT).padStart(6, "0")}`,
//       password: micaelPasswordHash,
//       role: "citoyen",
//       communeId: communeIds.get(micaelCommune.name)!,
//     },
//     update: {
//       first_name: "Micael",
//       last_name: "Lienou",
//       password: micaelPasswordHash,
//       role: "citoyen",
//       communeId: communeIds.get(micaelCommune.name)!,
//     },
//   });

//   const citizenIds = Array.from({ length: CITIZEN_COUNT }, (_, index) =>
//     stableUuid(`citoyen:${String(index + 1).padStart(2, "0")}`),
//   );
//   const seededReports = Array.from({ length: REPORT_COUNT }, (_, index) => {
//     const unit = units[index % CITIZEN_COUNT];
//     const template = reportTemplates[index % reportTemplates.length];
//     const image = demoImages.find(({ filename }) => filename === template.image)!;
//     const imagePath = imagePaths.get(image.filename)!;
//     const reportKey = `signalement-demo:${index + 1}`;

//     return {
//       id: stableUuid(reportKey),
//       description: `${template.description}\nPhoto : ${image.attribution} (${image.source}).`,
//       lieu: `Secteur central, ${unit.name}`,
//       categorie: categoryIds.get(template.category)!,
//       image: imagePath,
//       media: [imagePath],
//       status: demoStatuses[index % demoStatuses.length],
//       user: citizenIds[index % CITIZEN_COUNT],
//       commune: communeIds.get(unit.name)!,
//       // The schema stores integer coordinates; these stay within OCHA's Cameroon bounds.
//       latitude: deterministicInteger(`latitude:${reportKey}`, 3, 12),
//       longitude: deterministicInteger(`longitude:${reportKey}`, 9, 15),
//     };
//   });

//   await prisma.signalemment.createMany({
//     data: seededReports,
//     skipDuplicates: true,
//   });

//   await Promise.all(
//     seededReports.map(({ id, latitude, longitude }) =>
//       prisma.signalemment.updateMany({
//         where: { id },
//         data: { latitude, longitude },
//       }),
//     ),
//   );
// }

// main()
//   .catch((error: unknown) => {
//     process.exitCode = 1;
//     throw error;
//   })
//   .finally(async () => {
//     await prisma.$disconnect();
//   });


// import "dotenv/config";
// import { createHash } from "node:crypto";
// import bcrypt from "bcrypt";
// import prisma from "../src/config/prisma";

// const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD;
// const CITIZEN_PASSWORD = process.env.SEED_CITIZEN_PASSWORD;
// const MICAEL_PASSWORD = process.env.SEED_MICAEL_PASSWORD;

// const MICAEL_EMAIL = "lienoumicael@gmail.com";

// const ADMIN_DATA_URL =
//   "https://api.openadmindata.org/api/v1/countries/cm.json";

// interface AdministrativeUnit {
//   id: string;
//   name_local: string;
//   name_en: string;
//   parent_id: string | null;
//   parent_name_local: string | null;
// }

// interface AdministrativeResponse {
//   data: {
//     region: AdministrativeUnit[];
//     division: AdministrativeUnit[];
//     subdivision: AdministrativeUnit[];
//   };
// }

// interface CommuneUnit {
//   pcode: string;
//   name: string;
//   department: string;
//   region: string;
// }

// const categories = [
//   "Voirie et routes",
//   "Déchets et propreté",
//   "Éclairage public",
//   "Assainissement et drainage",
//   "Eau potable",
//   "Espaces verts",
//   "Bâtiments publics",
//   "Occupation du domaine public",
//   "Nuisances sonores",
//   "Mobilier urbain",
//   "Hygiène et salubrité",
//   "Sécurité des infrastructures",
// ];

// function stableUuid(value: string): string {
//   const hash = createHash("sha256")
//     .update(value)
//     .digest("hex")
//     .slice(0, 32);

//   return `${hash.slice(0, 8)}-${hash.slice(8, 12)}-5${hash.slice(13, 16)}-a${hash.slice(17, 20)}-${hash.slice(20, 32)}`;
// }

// function requirePasswords() {
//   if (!ADMIN_PASSWORD || !CITIZEN_PASSWORD || !MICAEL_PASSWORD) {
//     throw new Error("Les mots de passe de seed sont absents du fichier .env.");
//   }

//   if (ADMIN_PASSWORD.length < 12 || CITIZEN_PASSWORD.length < 12) {
//     throw new Error("Les mots de passe administrateur et citoyen doivent contenir 12 caractères minimum.");
//   }

//   return {
//     adminPassword: ADMIN_PASSWORD,
//     citizenPassword: CITIZEN_PASSWORD,
//     micaelPassword: MICAEL_PASSWORD,
//   };
// }

// async function loadCommunes(): Promise<CommuneUnit[]> {
//   console.log("Téléchargement des données administratives du Cameroun...");

//   const response = await fetch(ADMIN_DATA_URL, {
//     signal: AbortSignal.timeout(60000),
//   });

//   if (!response.ok) {
//     throw new Error(
//       `Impossible de télécharger les données administratives : HTTP ${response.status}`,
//     );
//   }

//   const result = (await response.json()) as AdministrativeResponse;

//   const regions = result.data.region;
//   const departments = result.data.division;
//   const subdivisions = result.data.subdivision;

//   if (
//     regions.length !== 10 ||
//     departments.length !== 58 ||
//     subdivisions.length !== 360
//   ) {
//     throw new Error("Les données administratives reçues sont incomplètes.");
//   }

//   const departmentMap = new Map(
//     departments.map((department) => [
//       department.id,
//       department,
//     ]),
//   );

//   const regionMap = new Map(
//     regions.map((region) => [
//       region.id,
//       region,
//     ]),
//   );

//   return subdivisions.map((unit) => {
//     if (!unit.parent_id) {
//       throw new Error(`Département absent pour ${unit.name_local}`);
//     }

//     const department = departmentMap.get(unit.parent_id);

//     if (!department || !department.parent_id) {
//       throw new Error(`Département introuvable pour ${unit.name_local}`);
//     }

//     const region = regionMap.get(department.parent_id);

//     if (!region) {
//       throw new Error(`Région introuvable pour ${unit.name_local}`);
//     }

//     return {
//       pcode: unit.id,
//       name: unit.name_local,
//       department: department.name_local,
//       region: region.name_local,
//     };
//   });
// }

// async function main() {
//   console.log("Début du seed Allô Mairie.");

//   const passwords = requirePasswords();

//   const [
//     adminHash,
//     citizenHash,
//     micaelHash,
//     units,
//   ] = await Promise.all([
//     bcrypt.hash(passwords.adminPassword, 12),
//     bcrypt.hash(passwords.citizenPassword, 12),
//     bcrypt.hash(passwords.micaelPassword, 12),
//     loadCommunes(),
//   ]);

//   console.log(`${units.length} arrondissements récupérés.`);

//   // 1. Création des communes

//   await prisma.commune.createMany({
//     data: units.map((unit) => ({
//       id: stableUuid(`commune:${unit.pcode}`),
//       nom: `${unit.name} (${unit.department})`,
//       nom_ville: unit.name,
//       population: null,
//     })),
//     skipDuplicates: true,
//   });

//   const communeRows = await prisma.commune.findMany({
//     select: {
//       id: true,
//       nom: true,
//     },
//   });

//   const communeMap = new Map(
//     communeRows.map((commune) => [
//       commune.nom,
//       commune.id,
//     ]),
//   );

//   // 2. Création des catégories

//   await prisma.categorie.createMany({
//     data: categories.map((nom) => ({
//       id: stableUuid(`categorie:${nom}`),
//       nom,
//     })),
//     skipDuplicates: true,
//   });

//   const categoryRows = await prisma.categorie.findMany({
//     where: {
//       nom: {
//         in: categories,
//       },
//     },
//     select: {
//       id: true,
//       nom: true,
//     },
//   });

//   const categoryMap = new Map(
//     categoryRows.map((category) => [
//       category.nom,
//       category.id,
//     ]),
//   );

//   // 3. Création des administrateurs

//   await prisma.user.createMany({
//     data: units.map((unit, index) => ({
//       id: stableUuid(`admin:${unit.pcode}`),
//       first_name: "Administrateur",
//       last_name: unit.name,
//       email: `admin-${unit.pcode.toLowerCase()}@demo.allomairie.test`,
//       tel: `+237699${String(index + 1).padStart(6, "0")}`,
//       password: adminHash,
//       role: "admin",
//       communeId: communeMap.get(
//         `${unit.name} (${unit.department})`,
//       )!,
//     })),
//     skipDuplicates: true,
//   });

//   // 4. Création des citoyens

//   const citizenProfiles = [
//     ["Aïcha", "Tchoumi"],
//     ["Samuel", "Mballa"],
//     ["Mireille", "Ngono"],
//     ["Patrick", "Nguema"],
//     ["Grâce", "Fotso"],
//     ["Stéphane", "Mbarga"],
//     ["Nadège", "Talla"],
//     ["Christiane", "Fomukong"],
//     ["Boris", "Njoya"],
//     ["Estelle", "Onana"],
//     ["Landry", "Kamga"],
//     ["Diane", "Abena"],
//     ["Rodrigue", "Ewane"],
//     ["Carine", "Tchinda"],
//     ["Fabrice", "Muna"],
//     ["Solange", "Nganou"],
//     ["Armand", "Biloa"],
//     ["Vanessa", "Mbappe"],
//     ["Eric", "Tchoua"],
//     ["Micael", "Lienou"],
//   ];

//   const citizenData = Array.from({ length: 40 }, (_, index) => {
//     const unit = units[index];

//     const profile = citizenProfiles[index - 20];

//     return {
//       id: stableUuid(`citoyen:${index + 1}`),
//       first_name: profile?.[0] ?? "Citoyen",
//       last_name: profile?.[1] ?? `Démo ${index + 1}`,
//       email:
//         index === 39
//           ? MICAEL_EMAIL
//           : index >= 20
//             ? `${profile?.[0].toLowerCase()}.${profile?.[1].toLowerCase()}@demo.allomairie.test`
//             : `citoyen${String(index + 1).padStart(2, "0")}@demo.allomairie.test`,
//       tel: `+237687${String(index + 1).padStart(6, "0")}`,
//       password: index === 39 ? micaelHash : citizenHash,
//       role: "citoyen" as const,
//       communeId: communeMap.get(
//         `${unit.name} (${unit.department})`,
//       )!,
//     };
//   });

//   await prisma.user.createMany({
//     data: citizenData.filter(
//       (citizen) => citizen.email !== MICAEL_EMAIL,
//     ),
//     skipDuplicates: true,
//   });

//   // 5. Création ou mise à jour du superuser

//   const referenceCommune = units.find(
//     (unit) => unit.name === "Yaoundé 1er",
//   ) ?? units[0];

//   const superuserCommuneId = communeMap.get(
//     `${referenceCommune.name} (${referenceCommune.department})`,
//   )!;

//   await prisma.user.upsert({
//     where: {
//       email: MICAEL_EMAIL,
//     },
//     create: {
//       id: stableUuid("superuser:micael"),
//       first_name: "Micael",
//       last_name: "Lienou",
//       email: MICAEL_EMAIL,
//       tel: "+237600000000",
//       password: micaelHash,
//       role: "superuser",
//       communeId: superuserCommuneId,
//     },
//     update: {
//       first_name: "Micael",
//       last_name: "Lienou",
//       password: micaelHash,
//       role: "superuser",
//       communeId: superuserCommuneId,
//     },



    
//   });

//   console.log("Superuser créé ou actualisé.");

//   console.log("Seed terminé pour les données principales.");
// }




// main()
//   .catch((error: unknown) => {
//     console.error("Erreur pendant le seed :", error);
//     process.exitCode = 1;
//   })
//   .finally(async () => {
//     await prisma.$disconnect();
//   });
import "dotenv/config";
import bcrypt from "bcrypt";
import { createHash } from "crypto";

import { PrismaClient } from "../generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

// ======================================================
// 1. CONFIGURATION PRISMA
// ======================================================

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL est absente du fichier .env");
}

const adapter = new PrismaPg({
  connectionString: databaseUrl,
});

const prisma = new PrismaClient({ adapter });

// ======================================================
// 2. CONFIGURATION GÉNÉRALE
// ======================================================

const ADMIN_DATA_URL =
  "https://api.openadmindata.org/api/v1/cm/subdivision.json";

const COMMUNE_COUNT = 360;
const CITIZEN_COUNT = 40;
const REPORT_COUNT = 80;

const MICAEL_EMAIL = "lienoumicael@gmail.com";

// ======================================================
// 3. VALIDATION DES VARIABLES D'ENVIRONNEMENT
// ======================================================

function requiredEnv(name: string): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(
      `La variable ${name} est absente du fichier .env`
    );
  }

  return value;
}

// ======================================================
// 4. GÉNÉRATION DES IDENTIFIANTS STABLES
// ======================================================

function stableUuid(value: string): string {
  const hash = createHash("sha256")
    .update(value)
    .digest("hex");

  return [
    hash.substring(0, 8),
    hash.substring(8, 12),
    "5" + hash.substring(13, 16),
    "a" + hash.substring(17, 20),
    hash.substring(20, 32),
  ].join("-");
}

// ======================================================
// 5. NORMALISATION DES NOMS
// ======================================================

function normalizeName(value: unknown): string {
  if (typeof value === "string") {
    return value.trim();
  }

  if (value && typeof value === "object") {
    const object = value as Record<string, unknown>;

    const candidates = [
      object.local,
      object.name_local,
      object.en,
      object.name_en,
    ];

    for (const candidate of candidates) {
      if (
        typeof candidate === "string" &&
        candidate.trim()
      ) {
        return candidate.trim();
      }
    }
  }

  return "";
}

// ======================================================
// 6. RÉCUPÉRATION DES 360 COMMUNES
// ======================================================

async function loadCommunes() {
  console.log("\nTéléchargement des données administratives...");

  const response = await fetch(ADMIN_DATA_URL);

  if (!response.ok) {
    throw new Error(
      `Erreur API : HTTP ${response.status}`
    );
  }

  const result: any = await response.json();

  // L'API renvoie les subdivisions dans "entities".
  const subdivisions = result?.entities;

  if (!Array.isArray(subdivisions)) {
    console.error(
      "Structure API reçue :",
      Object.keys(result ?? {})
    );

    throw new Error(
      "Le tableau entities est absent ou invalide."
    );
  }

  console.log(
    `Subdivisions récupérées : ${subdivisions.length}`
  );

  if (subdivisions.length !== COMMUNE_COUNT) {
    throw new Error(
      `Nombre incorrect de subdivisions : ${subdivisions.length}. ` +
      `${COMMUNE_COUNT} étaient attendues.`
    );
  }

  const communes = subdivisions.map(
    (unit: any, index: number) => {
      const name =
        normalizeName(unit.name) ||
        normalizeName(unit.name_local) ||
        normalizeName(unit.name_en);

      const department =
        normalizeName(unit.parent?.name) ||
        normalizeName(unit.parent_name_local) ||
        normalizeName(unit.parent_name_en) ||
        normalizeName(unit.department) ||
        "Département non renseigné";

      if (!name) {
        console.error(
          "Subdivision sans nom :",
          JSON.stringify(unit, null, 2)
        );

        throw new Error(
          `Nom de subdivision introuvable à l'index ${index}.`
        );
      }

      const sourceId = String(
        unit.id ??
        unit.slug ??
        `${name}-${department}-${index}`
      );

      return {
        id: stableUuid(`commune:${sourceId}`),
        nom: `${name} (${department})`,
        nom_ville: name,
        population: null,
      };
    }
  );

  console.log(
    `${communes.length} communes préparées avec succès.`
  );

  return communes;
}

// ======================================================
// 7. CATÉGORIES
// ======================================================

const categories = [
  "Voirie et routes",
  "Déchets et propreté",
  "Éclairage public",
  "Assainissement et drainage",
  "Eau potable",
  "Espaces verts",
  "Bâtiments publics",
  "Occupation du domaine public",
  "Nuisances sonores",
  "Mobilier urbain",
  "Hygiène et salubrité",
  "Sécurité des infrastructures",
];

const categoryMap = new Map<string, string>();

async function seedCategories() {
  console.log("\nInsertion des catégories...");

  for (const name of categories) {
    const id = stableUuid(`categorie:${name}`);

    await prisma.categorie.upsert({
      where: {
        nom: name,
      },

      update: {},

      create: {
        id,
        nom: name,
      },
    });

    categoryMap.set(name, id);
  }

  console.log(
    `${categories.length} catégories disponibles.`
  );
}

// ======================================================
// 8. ADMINISTRATEURS DES COMMUNES
// ======================================================

async function seedAdmins(communes: any[]) {
  console.log("\nCréation des administrateurs...");

  const password = await bcrypt.hash(
    requiredEnv("ADMIN_PASSWORD"),
    12
  );

  const admins = communes.map((commune, index) => ({
    id: stableUuid(`admin:${commune.id}`),

    first_name: "Administrateur",

    last_name: commune.nom_ville,

    email: `admin.${index + 1}@allomairie.cm`,

    tel: `699${String(index + 1).padStart(6, "0")}`,

    password,

    isActive: true,

    role: "admin" as const,

    communeId: commune.id,
  }));

  await prisma.user.createMany({
    data: admins,
    skipDuplicates: true,
  });

  console.log(
    `${admins.length} administrateurs traités.`
  );
}

// ======================================================
// 9. CITOYENS
// ======================================================

async function seedCitizens(communes: any[]) {
  console.log("\nCréation des citoyens...");

  const password = await bcrypt.hash(
    requiredEnv("CITIZEN_PASSWORD"),
    12
  );

  const profiles = [
    ["Aïcha", "Tchoumi"],
    ["Samuel", "Mballa"],
    ["Mireille", "Ngono"],
    ["Jean", "Mbarga"],
    ["Paul", "Talla"],
    ["Estelle", "Fouda"],
    ["David", "Nana"],
    ["Carine", "Atangana"],
    ["Junior", "Kamga"],
    ["Sandrine", "Ekotto"],
  ];

  const citizens = Array.from(
    { length: CITIZEN_COUNT },
    (_, index) => {
      const commune = communes[index % communes.length];

      const profile = profiles[index % profiles.length];

      return {
        id: stableUuid(`citizen:${index + 1}`),

        first_name:
          index < profiles.length
            ? profile[0]
            : `Citoyen${index + 1}`,

        last_name:
          index < profiles.length
            ? profile[1]
            : "Demo",

        email: `citoyen${index + 1}@allomairie.cm`,

        tel: `677${String(index + 1).padStart(6, "0")}`,

        password,

        isActive: true,

        role: "citoyen" as const,

        communeId: commune.id,
      };
    }
  );

  await prisma.user.createMany({
    data: citizens,
    skipDuplicates: true,
  });

  console.log(
    `${citizens.length} citoyens traités.`
  );
}

// ======================================================
// 10. RECHERCHE DE LA COMMUNE DE GAROUA
// ======================================================

async function findGarouaCommune() {
  console.log("\nRecherche de la commune de Garoua...");

  const communes = await prisma.commune.findMany({
    where: {
      nom_ville: {
        contains: "Garoua",
        mode: "insensitive",
      },
    },

    orderBy: {
      nom_ville: "asc",
    },
  });

  if (communes.length === 0) {
    throw new Error(
      "Aucune commune de Garoua trouvée dans la base de données."
    );
  }

  // Priorité à Garoua I.
  const garoua =
    communes.find(
      (commune) =>
        commune.nom_ville.trim().toLowerCase() === "garoua i"
    ) ||
    communes.find(
      (commune) =>
        commune.nom_ville.trim().toLowerCase() === "garoua"
    ) ||
    communes[0];

  console.log(`Commune sélectionnée : ${garoua.nom}`);

  return garoua;
}

// ======================================================
// 11. SUPERUSER
// ======================================================

async function seedSuperuser() {
  console.log("\nCréation du superuser...");

  const password = await bcrypt.hash(
    requiredEnv("MICAEL_PASSWORD"),
    12
  );

  // Rattachement à Garoua I si disponible.
  const communeGaroua = await findGarouaCommune();

  await prisma.user.upsert({
    where: {
      email: MICAEL_EMAIL,
    },

    update: {
      role: "superuser",
      isActive: true,
      password,
      communeId: communeGaroua.id,
    },

    create: {
      id: stableUuid("superuser:micael"),

      first_name: "Micael",

      last_name: "Lienou",

      email: MICAEL_EMAIL,

      tel: "698000001",

      password,

      isActive: true,

      role: "superuser",

      communeId: communeGaroua.id,
    },
  });

  console.log(
    `Superuser créé ou mis à jour : ${MICAEL_EMAIL}`
  );

  console.log(
    `Commune de rattachement : ${communeGaroua.nom}`
  );
}

// ======================================================
// 12. MODÈLES DE SIGNALEMENTS
// ======================================================

const reportTemplates = [
  {
    categorie: "Voirie et routes",
    description:
      "Présence d'un nid-de-poule important sur la chaussée, rendant la circulation difficile.",
    lieu: "À proximité du centre-ville",
  },
  {
    categorie: "Voirie et routes",
    description:
      "Chaussée fortement endommagée nécessitant une intervention des services municipaux.",
    lieu: "Sur une route secondaire",
  },
  {
    categorie: "Déchets et propreté",
    description:
      "Présence d'un dépôt sauvage d'ordures qui dégrade l'environnement du quartier.",
    lieu: "À proximité des habitations",
  },
  {
    categorie: "Déchets et propreté",
    description:
      "Accumulation de déchets ménagers non collectés depuis plusieurs jours.",
    lieu: "Près d'un espace public",
  },
  {
    categorie: "Éclairage public",
    description:
      "Plusieurs lampadaires ne fonctionnent plus dans cette rue.",
    lieu: "Sur une voie publique",
  },
  {
    categorie: "Assainissement et drainage",
    description:
      "Caniveau bouché empêchant l'écoulement normal des eaux.",
    lieu: "À proximité d'une habitation",
  },
  {
    categorie: "Eau potable",
    description:
      "Fuite d'eau importante observée sur une conduite publique.",
    lieu: "Dans le quartier",
  },
  {
    categorie: "Espaces verts",
    description:
      "Espace vert public mal entretenu nécessitant une intervention.",
    lieu: "Dans un espace public",
  },
  {
    categorie: "Bâtiments publics",
    description:
      "Dégradation visible d'un bâtiment public nécessitant des travaux.",
    lieu: "À proximité d'un service public",
  },
  {
    categorie: "Occupation du domaine public",
    description:
      "Occupation anarchique du domaine public gênant la circulation.",
    lieu: "Sur une voie publique",
  },
  {
    categorie: "Nuisances sonores",
    description:
      "Nuisances sonores répétées perturbant la tranquillité des riverains.",
    lieu: "Dans une zone résidentielle",
  },
  {
    categorie: "Mobilier urbain",
    description:
      "Mobilier urbain endommagé nécessitant une réparation.",
    lieu: "Dans un espace public",
  },
  {
    categorie: "Hygiène et salubrité",
    description:
      "Conditions d'hygiène préoccupantes dans cet espace public.",
    lieu: "Dans le quartier",
  },
  {
    categorie: "Sécurité des infrastructures",
    description:
      "Infrastructure publique présentant un risque pour les usagers.",
    lieu: "Sur une voie publique",
  },
];

const statuses = [
  "reçus",
  "en_cours",
  "resolus",
  "refusé",
] as const;

// ======================================================
// 13. CRÉATION DES SIGNALEMENTS
// ======================================================

async function seedReports(communes: any[]) {
  console.log("\nCréation des signalements...");

  const citizens = await prisma.user.findMany({
    where: {
      role: "citoyen",
      email: {
        startsWith: "citoyen",
      },
    },

    select: {
      id: true,
      communeId: true,
    },

    orderBy: {
      email: "asc",
    },
  });

  if (citizens.length === 0) {
    throw new Error(
      "Aucun citoyen disponible pour créer les signalements."
    );
  }

  const reports = Array.from(
    { length: REPORT_COUNT },
    (_, index) => {
      const citizen = citizens[index % citizens.length];

      const template =
        reportTemplates[index % reportTemplates.length];

      const commune = communes.find(
        (item) => item.id === citizen.communeId
      );

      if (!commune) {
        throw new Error(
          `Commune introuvable pour le citoyen ${citizen.id}`
        );
      }

      const categoryId = categoryMap.get(
        template.categorie
      );

      if (!categoryId) {
        throw new Error(
          `Catégorie introuvable : ${template.categorie}`
        );
      }

      return {
        id: stableUuid(`signalement:${index + 1}`),

        description: template.description,

        lieu: `${template.lieu} - ${commune.nom_ville}`,

        categorie: categoryId,

        image: null,

        media: [],

        status: statuses[index % statuses.length],

        user: citizen.id,

        commune: commune.id,

        latitude: null,

        longitude: null,
      };
    }
  );

  await prisma.signalemment.createMany({
    data: reports,
    skipDuplicates: true,
  });

  console.log(
    `${reports.length} signalements traités.`
  );
}

// ======================================================
// 14. BILAN DU SEED
// ======================================================

async function displaySummary() {
  console.log("\n======================================");
  console.log("             BILAN DU SEED");
  console.log("======================================");

  const [
    communeCount,
    categoryCount,
    adminCount,
    citizenCount,
    superuserCount,
    reportCount,
    superuser,
  ] = await Promise.all([
    prisma.commune.count(),

    prisma.categorie.count(),

    prisma.user.count({
      where: {
        role: "admin",
      },
    }),

    prisma.user.count({
      where: {
        role: "citoyen",
      },
    }),

    prisma.user.count({
      where: {
        role: "superuser",
      },
    }),

    prisma.signalemment.count(),

    prisma.user.findUnique({
      where: {
        email: MICAEL_EMAIL,
      },

      include: {
        commune: true,
      },
    }),
  ]);

  console.table({
    Communes: communeCount,
    Categories: categoryCount,
    Administrateurs: adminCount,
    Citoyens: citizenCount,
    Superusers: superuserCount,
    Signalements: reportCount,
  });

  console.log("\nRATTACHEMENT DU SUPERUSER");

  console.table({
    Email: superuser?.email,
    Role: superuser?.role,
    Commune: superuser?.commune?.nom ?? "Aucune",
  });
}

// ======================================================
// 15. FONCTION PRINCIPALE
// ======================================================

async function main() {
  console.log("\n======================================");
  console.log("       DÉBUT DU SEED ALLÔ MAIRIE");
  console.log("======================================");

  // Vérification des variables d'environnement.
  requiredEnv("ADMIN_PASSWORD");
  requiredEnv("CITIZEN_PASSWORD");
  requiredEnv("MICAEL_PASSWORD");

  // 1. Chargement des communes.
  const communes = await loadCommunes();

  // 2. Insertion des communes.
  await prisma.commune.createMany({
    data: communes,
    skipDuplicates: true,
  });

  console.log("Communes insérées ou déjà présentes.");

  // 3. Catégories.
  await seedCategories();

  // 4. Administrateurs.
  await seedAdmins(communes);

  // 5. Citoyens.
  await seedCitizens(communes);

  // 6. Superuser rattaché à Garoua.
  await seedSuperuser();

  // 7. Signalements.
  await seedReports(communes);

  // 8. Bilan.
  await displaySummary();

  console.log("\n======================================");
  console.log("       SEED TERMINÉ AVEC SUCCÈS");
  console.log("======================================");
}

// ======================================================
// 16. EXÉCUTION ET FERMETURE
// ======================================================

main()
  .catch((error) => {
    console.error("\nERREUR PENDANT LE SEED :");
    console.error(error);

    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });