const photos = {
  bmwSaloon: "/vehicles/bmw-5.jpg",
  bmwCoupe: "/vehicles/volvo.jpg",
  bmwFast: "/vehicles/bmw-3.jpg",
  mercedes: "/vehicles/merc.jpg",
  mercedesAlt: "/vehicles/mini.jpg",
  audi: "/vehicles/audi.jpg",
  audiSport: "/vehicles/audi-a4.jpg",
  porsche: "/vehicles/porsche.jpg",
  tesla: "/vehicles/tesla.jpg",
  golf: "/vehicles/golf.jpg",
  ford: "/vehicles/ford.jpg",
  toyota: "/vehicles/toyota.jpg",
  honda: "/vehicles/range.jpg",
  suv: "/vehicles/suv.jpg",
  hatch: "/vehicles/hatch.jpg",
  classic: "/vehicles/damage.jpg",
  mclaren: "/vehicles/jaguar.jpg",
};

export function photosFor(make: string, bodyType: string, damaged: boolean): string[] {
  const key = make.toLowerCase();
  let primary = photos.hatch;
  if (key.includes("bmw")) primary = bodyType === "Coupe" ? photos.bmwCoupe : photos.bmwSaloon;
  else if (key.includes("mercedes")) primary = photos.mercedes;
  else if (key.includes("audi")) primary = photos.audi;
  else if (key.includes("porsche")) primary = photos.porsche;
  else if (key.includes("tesla")) primary = photos.tesla;
  else if (key.includes("volkswagen") || key.includes("vw")) primary = photos.golf;
  else if (key.includes("ford")) primary = bodyType === "SUV" ? photos.suv : photos.ford;
  else if (key.includes("toyota")) primary = photos.toyota;
  else if (key.includes("honda")) primary = photos.honda;
  else if (key.includes("land rover") || bodyType === "SUV") primary = photos.suv;
  else if (key.includes("mini") || bodyType === "Hatchback") primary = photos.hatch;
  else if (key.includes("jaguar") || key.includes("mclaren")) primary = photos.mclaren;
  const gallery = [primary];
  if (damaged) gallery.push(photos.classic);
  gallery.push(photos.bmwFast);
  return gallery;
}

export const photoDisclaimer =
  "Sample photography for the demo. Images are illustrative and are not photographs of the listed vehicle.";
