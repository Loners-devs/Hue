FROM oven/bun:1.4.5@sha256:3aa040e5445efa09d75bb428a64ba50db13e2b3ac9b6b0c7f145615f62b2ee18 AS bun
FROM node:26.13.1-bookworm-slim@sha256:5df79989ed685e09f0a98019db4cebfb22fb9df1a53c0161664a011f7ff6b0f1
COPY --from=bun /usr/local/bin/bun /usr/local/bin/bun
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates curl git unzip sudo python3 libvulkan1 mesa-vulkan-drivers \
 && rm -rf /var/lib/apt/lists/* \
 && echo 'node ALL=(root) NOPASSWD: /usr/bin/chown' > /etc/sudoers.d/node-volume \
 && chmod 0440 /etc/sudoers.d/node-volume
ARG TARGETARCH
# Official Rokit v1.2.0 release digests from GitHub release metadata.
RUN set -eu; case "$TARGETARCH" in amd64) arch=x86_64; sum=951a7f3ec3d2a5e021fd1867d32f69f010ee4c2927f644b759578afc59c65fc0;; arm64) arch=aarch64; sum=b9ba200dd70620d9dbc11bbb0b368a62c6891328e6bc5fab4b7f68200089553a;; *) echo "Unsupported architecture: $TARGETARCH" >&2; exit 1;; esac; \
 curl -fsSL "https://github.com/rojo-rbx/rokit/releases/download/v1.2.0/rokit-1.2.0-linux-${arch}.zip" -o /tmp/rokit.zip; \
 echo "$sum  /tmp/rokit.zip" | sha256sum -c -; unzip -q /tmp/rokit.zip -d /usr/local/bin; rm /tmp/rokit.zip
ENV PATH="/home/node/.rokit/bin:${PATH}"
RUN mkdir -p /app && chown node:node /app
WORKDIR /app
COPY --chown=node:node package.json bun.lock rokit.toml ./
USER node
RUN rokit self-install && rokit install --no-trust-check
RUN bun install --frozen-lockfile
COPY --chown=node:node . .
CMD ["bun", "run", "test"]