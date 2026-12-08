import { useContext } from "react";
import { INSCRIPTIONS_CLOSES, LIBELLE_CLOS } from "@/lib/utils";
import { Button } from "./reusable-ui/button";
import Context from "@/context/Context";

export default function CallToAction() {
  const { handleClicked } = useContext(Context);

  return (
    <section id="participer" className="scroll-mt-16 h-60 sm:h-96 bg-fushia flex flex-col space-y-4 justify-center items-center text-center bg-white">
      <p className="font-Raleway font-semibold text-lg md:text-3xl text-bleu px-5">
        Joignez votre rose aux nôtres et <br />
        offrons à Marie un beau bouquet
      </p>
      <Button
        onClick={handleClicked}
        disabled={INSCRIPTIONS_CLOSES}
        className="font-Raleway w-48 md:w-60 transition duration-300 ease-in-out transform hover:scale-105 disabled:bg-gray-400"
      >
        {INSCRIPTIONS_CLOSES ? LIBELLE_CLOS : "Participer"}
      </Button>
    </section>
  );
}
