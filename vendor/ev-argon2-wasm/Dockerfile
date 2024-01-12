FROM emscripten/emsdk

ARG http_proxy
ARG https_proxy
ARG no_proxy

ENV EMSCRIPTEN=/emsdk/upstream/emscripten
RUN apt update && apt install -y dos2unix clang lld eslint
COPY ./src /app/src
COPY ./scripts/Makefile-clang /app/scripts/Makefile-clang
WORKDIR /app
CMD find /app/ -exec dos2unix {} \; && \
    mkdir -p /app/wasm && \
    make -f /app/scripts/Makefile-clang --silent --always-make --output-sync=target -j8 all && \
    cp /app/wasm/* /out

