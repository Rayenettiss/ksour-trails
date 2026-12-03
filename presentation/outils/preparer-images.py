"""Prépare les images de la présentation (recadrage et réduction) dans un dossier temporaire.
Usage : python3 presentation/outils/preparer-images.py /tmp/pp   (depuis la racine du dépôt)
Les sources sont les fichiers du dépôt : docs/captures, docs/maquettes, docs/schemas, docs/swagger.png."""
import sys
from pathlib import Path
from PIL import Image

sortie = Path(sys.argv[1] if len(sys.argv) > 1 else "/tmp/pp")
sortie.mkdir(parents=True, exist_ok=True)
docs = Path(__file__).resolve().parents[2] / "docs"


def enregistrer(image, nom, largeur=1600):
    image = image.convert("RGB")
    image = image.resize((largeur, int(image.height * largeur / image.width)), Image.LANCZOS)
    image.save(sortie / nom, optimize=True)


enregistrer(Image.open(docs / "maquettes/01-accueil.png").crop((0, 0, 1440, 900)), "mk-accueil.png")
for source, nom in [
    ("01-accueil", "cap-accueil"),
    ("04-liste-circuits", "cap-circuits"),
    ("06-constructeur-circuit", "cap-constructeur"),
    ("16-reservation-capacite", "cap-capacite"),
]:
    enregistrer(Image.open(docs / f"captures/{source}.png"), nom + ".png")
enregistrer(Image.open(docs / "captures/19-accueil-mobile.png"), "cap-mobile.png", 720)
enregistrer(Image.open(docs / "swagger.png").crop((0, 0, 2560, 1500)), "swagger-haut.png")
enregistrer(Image.open(docs / "schemas/architecture.png"), "archi.png", 2000)
print("images prêtes dans", sortie)
