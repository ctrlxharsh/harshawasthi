import assert from "node:assert/strict";
import { renderToStaticMarkup } from "react-dom/server";
import { Workshops } from "../components/Workshops";

const item = { _id: "one", title: "Sample workshop", role: "Guest lecturer", description: "Sample description" };
const render = (items: typeof item[]) => renderToStaticMarkup(<Workshops items={items} title="Workshops" intro="Teaching" />);
assert.equal(render([]), "");
assert.equal((render([item]).match(/<h3>Sample workshop<\/h3>/g) || []).length, 1);
assert.equal((render([item, { ...item, _id: "two" }]).match(/<h3>Sample workshop<\/h3>/g) || []).length, 2);
const uploaded = renderToStaticMarkup(<Workshops items={[{ ...item, videoFileUrl: "https://cdn.sanity.io/files/video.mp4", videoUrl: "/old.mp4" }]} title="Workshops" intro="Teaching" />);
assert.match(uploaded, /src="https:\/\/cdn\.sanity\.io\/files\/video\.mp4"/);
assert.doesNotMatch(uploaded, /src="\/old\.mp4"/);
console.log("Workshop rendering checks passed.");
