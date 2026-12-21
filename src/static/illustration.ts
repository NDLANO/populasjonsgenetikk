// Den statiske utgaven kan ikke hente bildet fra Lovables bildelager. Bildet følger derfor
// med i bygget, og erstatter src/assets/billegrupper.png.asset.json via alias i
// vite.static.config.ts.
import url from "./billegrupper.png";

export default { url };
