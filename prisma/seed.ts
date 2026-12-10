import "dotenv/config";
import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { inflateRawSync } from "node:zlib";
import bcrypt from "bcrypt";
import prisma from "../src/config/prisma";

const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD;
const CITIZEN_PASSWORD = process.env.SEED_CITIZEN_PASSWORD;
const MICAEL_EMAIL = "lienoumicael@gmail.com";
const MICAEL_PASSWORD = process.env.SEED_MICAEL_PASSWORD;
const COMMUNE_COUNT = 360;
const INITIAL_CITIZEN_COUNT = 20;
const ADDITIONAL_CITIZEN_COUNT = 20;
const CITIZEN_COUNT = INITIAL_CITIZEN_COUNT + ADDITIONAL_CITIZEN_COUNT;
const REPORT_COUNT = 80;
const UPLOAD_DIRECTORY = path.resolve("uploads", "signalement");
// OCHA/INC Admin 3 data (360 arrondissements), CC BY-IGO 3.0; these are demo Commune rows, not a verified council roster.
const ADMIN_BOUNDARIES_URL =
  "https://data.humdata.org/dataset/b13f08ef-92ee-4446-9b0a-e219f5c25415/resource/2248ac6d-9675-47de-90d3-1e7ce6e601b1/download/cmr_admin_boundaries.geojson.zip";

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
] as const;

const additionalCitizenProfiles = [
  { first_name: "Aïcha", last_name: "Tchoumi", email: "aicha.tchoumi@demo.allomairie.test" },
  { first_name: "Samuel", last_name: "Mballa", email: "samuel.mballa@demo.allomairie.test" },
  { first_name: "Mireille", last_name: "Ngono", email: "mireille.ngono@demo.allomairie.test" },
  { first_name: "Patrick", last_name: "Nguema", email: "patrick.nguema@demo.allomairie.test" },
  { first_name: "Grâce", last_name: "Fotso", email: "grace.fotso@demo.allomairie.test" },
  { first_name: "Stéphane", last_name: "Mbarga", email: "stephane.mbarga@demo.allomairie.test" },
  { first_name: "Nadège", last_name: "Talla", email: "nadege.talla@demo.allomairie.test" },
  { first_name: "Christiane", last_name: "Fomukong", email: "christiane.fomukong@demo.allomairie.test" },
  { first_name: "Boris", last_name: "Njoya", email: "boris.njoya@demo.allomairie.test" },
  { first_name: "Estelle", last_name: "Onana", email: "estelle.onana@demo.allomairie.test" },
  { first_name: "Landry", last_name: "Kamga", email: "landry.kamga@demo.allomairie.test" },
  { first_name: "Diane", last_name: "Abena", email: "diane.abena@demo.allomairie.test" },
  { first_name: "Rodrigue", last_name: "Ewane", email: "rodrigue.ewane@demo.allomairie.test" },
  { first_name: "Carine", last_name: "Tchinda", email: "carine.tchinda@demo.allomairie.test" },
  { first_name: "Fabrice", last_name: "Muna", email: "fabrice.muna@demo.allomairie.test" },
  { first_name: "Solange", last_name: "Nganou", email: "solange.nganou@demo.allomairie.test" },
  { first_name: "Armand", last_name: "Biloa", email: "armand.biloa@demo.allomairie.test" },
  { first_name: "Vanessa", last_name: "Mbappe", email: "vanessa.mbappe@demo.allomairie.test" },
  { first_name: "Eric", last_name: "Tchoua", email: "eric.tchoua@demo.allomairie.test" },
  { first_name: "Micael", last_name: "Lienou", email: MICAEL_EMAIL },
] as const;

const reportTemplates = [
  {
    category: "Voirie et routes",
    description:
      "Données de démonstration : nid-de-poule signalé sur une voie. La photo est illustrative et ne documente pas un incident réel dans cette commune.",
    image: "pothole-road.jpg",
  },
  {
    category: "Voirie et routes",
    description:
      "Données de démonstration : chaussée endommagée à contrôler. La photo est illustrative et ne documente pas un incident réel dans cette commune.",
    image: "pothole-road-2.jpg",
  },
  {
    category: "Déchets et propreté",
    description:
      "Données de démonstration : dépôt d’ordures à vérifier par les services municipaux. La photo est illustrative et ne documente pas un incident réel dans cette commune.",
    image: "waste-dump.jpg",
  },
  {
    category: "Déchets et propreté",
    description:
      "Données de démonstration : accumulation de déchets à vérifier. La photo est illustrative et ne documente pas un incident réel dans cette commune.",
    image: "waste-dump-2.jpg",
  },
] as const;

const demoStatuses = ["reçus", "en_cours", "resolus", "refusé"] as const;

const demoImages = [
  {
    filename: "pothole-road.jpg",
    url: "https://upload.wikimedia.org/wikipedia/commons/c/c7/Pothole_Big.jpg",
    source: "https://commons.wikimedia.org/wiki/File:Pothole_Big.jpg",
    attribution: "Uncl3dad, domaine public",
  },
  {
    filename: "pothole-road-2.jpg",
    url: "https://upload.wikimedia.org/wikipedia/commons/8/86/Pothole_in_Villeray%2C_Montr%C3%A9al.jpg",
    source:
      "https://commons.wikimedia.org/wiki/File:Pothole_in_Villeray,_Montr%C3%A9al.jpg",
    attribution: "Miguel Tremblay, domaine public",
  },
  {
    filename: "waste-dump.jpg",
    url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7e/Garbage_dump_294A0043_S%C3%A3o_Vicente.jpg/960px-Garbage_dump_294A0043_S%C3%A3o_Vicente.jpg",
    source:
      "https://commons.wikimedia.org/wiki/File:Garbage_dump_294A0043_S%C3%A3o_Vicente.jpg",
    attribution: "Christian Pirkl, CC BY-SA 4.0",
  },
  {
    filename: "waste-dump-2.jpg",
    url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/36/Garbage_dump_294A0062_S%C3%A3o_Vicente.jpg/960px-Garbage_dump_294A0062_S%C3%A3o_Vicente.jpg",
    source:
      "https://commons.wikimedia.org/wiki/File:Garbage_dump_294A0062_S%C3%A3o_Vicente.jpg",
    attribution: "Christian Pirkl, CC BY-SA 4.0",
  },
] as const;

interface CommuneUnit {
  pcode: string;
  name: string;
}

interface GeoJsonFeature {
  properties?: Record<string, unknown>;
}

function stableUuid(value: string): string {
  const hash = createHash("sha256").update(value).digest("hex").slice(0, 32);
  return `${hash.slice(0, 8)}-${hash.slice(8, 12)}-5${hash.slice(13, 16)}-a${hash.slice(17, 20)}-${hash.slice(20, 32)}`;
}

function deterministicInteger(seed: string, minimum: number, maximum: number) {
  const value = createHash("sha256").update(seed).digest().readUInt32BE(0);
  return minimum + (value % (maximum - minimum + 1));
}

function readZipEntry(archive: Buffer, targetName: string): Buffer {
  const minimumOffset = Math.max(0, archive.length - 22 - 0xffff);
  let endOfCentralDirectory = -1;

  for (let offset = archive.length - 22; offset >= minimumOffset; offset -= 1) {
    if (archive.readUInt32LE(offset) === 0x06054b50) {
      endOfCentralDirectory = offset;
      break;
    }
  }

  if (endOfCentralDirectory < 0) {
    throw new Error("Archive des limites administratives invalide.");
  }

  const entryCount = archive.readUInt16LE(endOfCentralDirectory + 10);
  let entryOffset = archive.readUInt32LE(endOfCentralDirectory + 16);

  for (let index = 0; index < entryCount; index += 1) {
    if (archive.readUInt32LE(entryOffset) !== 0x02014b50) {
      throw new Error("Index de l’archive des limites administratives invalide.");
    }

    const compressionMethod = archive.readUInt16LE(entryOffset + 10);
    const compressedSize = archive.readUInt32LE(entryOffset + 20);
    const filenameLength = archive.readUInt16LE(entryOffset + 28);
    const extraLength = archive.readUInt16LE(entryOffset + 30);
    const commentLength = archive.readUInt16LE(entryOffset + 32);
    const localHeaderOffset = archive.readUInt32LE(entryOffset + 42);
    const filename = archive
      .subarray(entryOffset + 46, entryOffset + 46 + filenameLength)
      .toString("utf8");

    if (filename === targetName) {
      if (archive.readUInt32LE(localHeaderOffset) !== 0x04034b50) {
        throw new Error(`Entrée ${targetName} invalide dans l’archive.`);
      }

      const localFilenameLength = archive.readUInt16LE(localHeaderOffset + 26);
      const localExtraLength = archive.readUInt16LE(localHeaderOffset + 28);
      const dataOffset =
        localHeaderOffset + 30 + localFilenameLength + localExtraLength;
      const compressedData = archive.subarray(
        dataOffset,
        dataOffset + compressedSize,
      );

      if (compressionMethod === 0) return compressedData;
      if (compressionMethod === 8) return inflateRawSync(compressedData);
      throw new Error(`Compression ZIP non prise en charge : ${compressionMethod}.`);
    }

    entryOffset += 46 + filenameLength + extraLength + commentLength;
  }

  throw new Error(`Fichier ${targetName} absent de l’archive téléchargée.`);
}

function requiredProperty(properties: Record<string, unknown>, key: string) {
  const value = properties[key];
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

async function loadCommunes(): Promise<CommuneUnit[]> {
  const response = await fetch(ADMIN_BOUNDARIES_URL, {
    signal: AbortSignal.timeout(60_000),
  });
  if (!response.ok) {
    throw new Error(`Téléchargement des limites administratives : HTTP ${response.status}.`);
  }

  const archive = Buffer.from(await response.arrayBuffer());
  const geoJson = JSON.parse(
    readZipEntry(archive, "cmr_admin3_em.geojson").toString("utf8"),
  ) as { features?: GeoJsonFeature[] };
  const units = (geoJson.features ?? []).map(({ properties }) => {
    if (!properties) throw new Error("Une unité administrative n’a pas d’attributs.");

    const pcode = requiredProperty(properties, "adm3_pcode");
    const name = requiredProperty(properties, "adm3_name");
    if (!pcode || !name) {
      throw new Error("Une unité administrative n’a pas de code ou de nom.");
    }

    return { pcode, name };
  });

  if (
    units.length !== COMMUNE_COUNT ||
    new Set(units.map(({ pcode }) => pcode)).size !== COMMUNE_COUNT ||
    new Set(units.map(({ name }) => name)).size !== COMMUNE_COUNT
  ) {
    throw new Error(`La source doit contenir exactement ${COMMUNE_COUNT} unités distinctes.`);
  }

  return units;
}

async function downloadImages(): Promise<Map<string, string>> {
  await mkdir(UPLOAD_DIRECTORY, { recursive: true });
  const paths = new Map<string, string>();

  for (const image of demoImages) {
    let response: Response | undefined;
    for (let attempt = 0; attempt < 4; attempt += 1) {
      response = await fetch(image.url, {
        headers: { "User-Agent": "AlloMairie-DemoSeed/1.0" },
        signal: AbortSignal.timeout(30_000),
      });
      if (response.status !== 429 && response.status < 500) break;
      if (attempt === 3) break;

      const retryAfter = Number(response.headers.get("retry-after"));
      const delay = Number.isFinite(retryAfter) && retryAfter > 0
        ? Math.min(retryAfter * 1_000, 60_000)
        : (attempt + 1) * 2_000;
      await new Promise((resolve) => setTimeout(resolve, delay));
    }

    const contentType = response?.headers.get("content-type") ?? "";
    if (!response?.ok || !contentType.startsWith("image/")) {
      throw new Error(
        `Téléchargement de l’image ${image.filename} impossible (HTTP ${response?.status ?? "inconnu"}).`,
      );
    }

    const data = Buffer.from(await response.arrayBuffer());
    if (data.length === 0 || data.length > 10 * 1024 * 1024) {
      throw new Error(`Taille invalide pour l’image ${image.filename}.`);
    }

    await writeFile(path.join(UPLOAD_DIRECTORY, image.filename), data);
    paths.set(image.filename, `/uploads/signalement/${image.filename}`);
  }

  return paths;
}

function requireSeedPasswords(): {
  adminPassword: string;
  citizenPassword: string;
  micaelPassword: string;
} {
  if (!ADMIN_PASSWORD || !CITIZEN_PASSWORD || !MICAEL_PASSWORD) {
    throw new Error(
      "Définir les mots de passe SEED_ADMIN_PASSWORD, SEED_CITIZEN_PASSWORD et SEED_MICAEL_PASSWORD dans .env.",
    );
  }
  if (ADMIN_PASSWORD.length < 12 || CITIZEN_PASSWORD.length < 12) {
    throw new Error("Les mots de passe de seed doivent contenir au moins 12 caractères.");
  }
  if (ADMIN_PASSWORD === CITIZEN_PASSWORD) {
    throw new Error("Utiliser des mots de passe différents pour les admins et les citoyens.");
  }
  if (MICAEL_PASSWORD.length < 8) {
    throw new Error("Le mot de passe de Micael doit respecter le minimum de 8 caractères.");
  }

  return {
    adminPassword: ADMIN_PASSWORD,
    citizenPassword: CITIZEN_PASSWORD,
    micaelPassword: MICAEL_PASSWORD,
  };
}

async function main() {
  const { adminPassword, citizenPassword, micaelPassword } = requireSeedPasswords();
  const [adminPasswordHash, citizenPasswordHash, micaelPasswordHash, units] = await Promise.all([
    bcrypt.hash(adminPassword, 12),
    bcrypt.hash(citizenPassword, 12),
    bcrypt.hash(micaelPassword, 12),
    loadCommunes(),
  ]);
  const imagePaths = await downloadImages();

  await prisma.commune.createMany({
    data: units.map((unit, index) => ({
      id: stableUuid(`commune:${unit.pcode}`),
      nom: unit.name,
      nom_ville: unit.name,
      population: 2_500 + ((index * 7_919) % 450_000),
    })),
    skipDuplicates: true,
  });

  const communeRows = await prisma.commune.findMany({
    where: { nom: { in: units.map(({ name }) => name) } },
    select: { id: true, nom: true },
  });
  const communeIds = new Map(communeRows.map(({ id, nom }) => [nom, id]));
  if (communeIds.size !== COMMUNE_COUNT) {
    throw new Error("Impossible de retrouver les 360 communes après insertion.");
  }

  await prisma.categorie.createMany({
    data: categories.map((nom) => ({
      id: stableUuid(`categorie:${nom}`),
      nom,
    })),
    skipDuplicates: true,
  });
  const categoryRows = await prisma.categorie.findMany({
    where: { nom: { in: [...categories] } },
    select: { id: true, nom: true },
  });
  const categoryIds = new Map(categoryRows.map(({ id, nom }) => [nom, id]));
  if (categoryIds.size !== categories.length) {
    throw new Error("Impossible de retrouver toutes les catégories de démonstration.");
  }

  await prisma.user.createMany({
    data: units.map((unit, index) => ({
      id: stableUuid(`admin:${unit.pcode}`),
      first_name: "Administrateur",
      last_name: unit.name,
      email: `admin-${unit.pcode.toLowerCase()}@demo.allomairie.test`,
      tel: `+237699${String(index + 1).padStart(6, "0")}`,
      password: adminPasswordHash,
      role: "admin",
      communeId: communeIds.get(unit.name)!,
    })),
    skipDuplicates: true,
  });

  await prisma.user.createMany({
    data: [
      ...units.slice(0, INITIAL_CITIZEN_COUNT).map((unit, index) => ({
        id: stableUuid(`citoyen:${String(index + 1).padStart(2, "0")}`),
        first_name: "Citoyen",
        last_name: `Démo ${String(index + 1).padStart(2, "0")}`,
        email: `citoyen${String(index + 1).padStart(2, "0")}@demo.allomairie.test`,
        tel: `+237688${String(index + 1).padStart(6, "0")}`,
        password: citizenPasswordHash,
        role: "citoyen" as const,
        communeId: communeIds.get(unit.name)!,
      })),
      ...additionalCitizenProfiles.map((profile, index) => {
        const citizenNumber = INITIAL_CITIZEN_COUNT + index + 1;
        const unit = units[citizenNumber - 1];

        return {
          id: stableUuid(`citoyen:${String(citizenNumber).padStart(2, "0")}`),
          first_name: profile.first_name,
          last_name: profile.last_name,
          email: profile.email,
          tel: `+237687${String(citizenNumber).padStart(6, "0")}`,
          password: profile.email === MICAEL_EMAIL ? micaelPasswordHash : citizenPasswordHash,
          role: "citoyen" as const,
          communeId: communeIds.get(unit.name)!,
        };
      }),
    ],
    skipDuplicates: true,
  });

  const micaelCommune = units[CITIZEN_COUNT - 1];
  await prisma.user.upsert({
    where: { email: MICAEL_EMAIL },
    create: {
      id: stableUuid(`citoyen:${String(CITIZEN_COUNT).padStart(2, "0")}`),
      first_name: "Micael",
      last_name: "Lienou",
      email: MICAEL_EMAIL,
      tel: `+237687${String(CITIZEN_COUNT).padStart(6, "0")}`,
      password: micaelPasswordHash,
      role: "citoyen",
      communeId: communeIds.get(micaelCommune.name)!,
    },
    update: {
      first_name: "Micael",
      last_name: "Lienou",
      password: micaelPasswordHash,
      role: "citoyen",
      communeId: communeIds.get(micaelCommune.name)!,
    },
  });

  const citizenIds = Array.from({ length: CITIZEN_COUNT }, (_, index) =>
    stableUuid(`citoyen:${String(index + 1).padStart(2, "0")}`),
  );
  const seededReports = Array.from({ length: REPORT_COUNT }, (_, index) => {
    const unit = units[index % CITIZEN_COUNT];
    const template = reportTemplates[index % reportTemplates.length];
    const image = demoImages.find(({ filename }) => filename === template.image)!;
    const imagePath = imagePaths.get(image.filename)!;
    const reportKey = `signalement-demo:${index + 1}`;

    return {
      id: stableUuid(reportKey),
      description: `${template.description}\nPhoto : ${image.attribution} (${image.source}).`,
      lieu: `Secteur central, ${unit.name}`,
      categorie: categoryIds.get(template.category)!,
      image: imagePath,
      media: [imagePath],
      status: demoStatuses[index % demoStatuses.length],
      user: citizenIds[index % CITIZEN_COUNT],
      commune: communeIds.get(unit.name)!,
      // The schema stores integer coordinates; these stay within OCHA's Cameroon bounds.
      latitude: deterministicInteger(`latitude:${reportKey}`, 3, 12),
      longitude: deterministicInteger(`longitude:${reportKey}`, 9, 15),
    };
  });

  await prisma.signalemment.createMany({
    data: seededReports,
    skipDuplicates: true,
  });

  await Promise.all(
    seededReports.map(({ id, latitude, longitude }) =>
      prisma.signalemment.updateMany({
        where: { id },
        data: { latitude, longitude },
      }),
    ),
  );
}

main()
  .catch((error: unknown) => {
    process.exitCode = 1;
    throw error;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
