echo "Running dev server..."
rm -rf ./build
tsc --watch &
npx watch-http-server . &
wait