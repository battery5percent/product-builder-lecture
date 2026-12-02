const modelBase = "https://teachablemachine.withgoogle.com/models/PyqWfZFP0/";
const animalNames = { dog: "강아지상", cat: "고양이상" };
const photoInput = document.getElementById("animal-photo");
const preview = document.getElementById("animal-preview");
const predictButton = document.getElementById("animal-predict");
const animalStatus = document.getElementById("animal-status");
const result = document.getElementById("animal-result");

let previewUrl;
let animalModel;

photoInput.addEventListener("change", async () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    previewUrl = undefined;
    preview.removeAttribute("src");
    preview.hidden = true;
    predictButton.disabled = true;
    animalStatus.textContent = "";
    result.replaceChildren();

    const file = photoInput.files[0];
    if (!file) return;

    const url = URL.createObjectURL(file);
    previewUrl = url;
    preview.src = url;

    try {
        await preview.decode();
        if (previewUrl !== url) return;
        preview.hidden = false;
        predictButton.disabled = false;
    } catch {
        if (previewUrl !== url) return;
        URL.revokeObjectURL(url);
        previewUrl = undefined;
        preview.removeAttribute("src");
        photoInput.value = "";
        animalStatus.textContent = "사진을 열 수 없어요. JPG나 PNG 파일로 다시 시도해 주세요.";
    }
});

predictButton.addEventListener("click", async () => {
    predictButton.disabled = true;
    photoInput.disabled = true;
    result.replaceChildren();
    animalStatus.textContent = animalModel ? "사진을 분석하는 중…" : "모델을 불러오는 중…";

    try {
        animalModel ??= await window.tmImage.load(modelBase + "model.json", modelBase + "metadata.json");
        animalStatus.textContent = "사진을 분석하는 중…";
        const predictions = await animalModel.predict(preview);
        const [first, second] = predictions.sort((a, b) => b.probability - a.probability);
        const headline = document.createElement("strong");
        headline.textContent = first.probability === second.probability
            ? "두 동물상이 비슷해요"
            : `${animalNames[first.className]}에 가까워요!`;
        const scores = document.createElement("p");
        scores.textContent = predictions.map(({ className, probability }) =>
            `${animalNames[className]} ${(probability * 100).toFixed(1)}%`
        ).join(" · ");
        result.append(headline, scores);
        animalStatus.textContent = "";
    } catch (error) {
        console.error("동물상 분석 실패", error);
        animalStatus.textContent = "분석하지 못했어요. 인터넷 연결을 확인하고 다시 시도해 주세요.";
    } finally {
        predictButton.disabled = false;
        photoInput.disabled = false;
    }
});
