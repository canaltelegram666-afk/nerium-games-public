# NERIUM Games — public deployment

This repository is the public GitHub Pages deployment controller for NERIUM Games.

The application source remains in the private `juegosneriumchannel` repository. GitHub Actions reads that private source using the repository secret `NERIUM_SOURCE_TOKEN`, builds the static site, and publishes the compiled output to GitHub Pages.

The public site contains the NERIUM menu, Flor de la Muerte, Dragón del Grupo, and Cookie Defense. User accounts and game progress are handled by the existing backend services; private database credentials are not included in this repository.
