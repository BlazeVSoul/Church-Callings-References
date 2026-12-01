
let callingData = [];
let expandedCategories = new Set();

const categoryList = document.getElementById("categoryList");
const searchInput = document.getElementById("searchInput");
const directoryView = document.getElementById("directoryView");
const detailView = document.getElementById("detailView");
const callingContent = document.getElementById("callingContent");
const backButton = document.getElementById("backButton");

async function loadCallings() {
    try {
        const response = await fetch("data/callings.json");

        if (!response.ok) {
            throw new Error("Unable to load calling data.");
        }

        const data = await response.json();
        callingData = data.categories || [];

        renderDirectory();
    }
    catch (error) {
        categoryList.innerHTML =
            '<p class="empty-message">Unable to load the calling directory.</p>';

        console.error(error);
    }
}

function renderDirectory() {
    const searchTerm = searchInput.value.trim().toLowerCase();

    categoryList.innerHTML = "";

    let hasResults = false;

    callingData.forEach((category, categoryIndex) => {
        const matchingCallings = category.callings.filter(calling => {
            if (!searchTerm) {
                return true;
            }

            const callingText = JSON.stringify(calling).toLowerCase();

            return callingText.includes(searchTerm);
        });

        if (searchTerm && matchingCallings.length === 0) {
            return;
        }

        hasResults = true;

        const isExpanded = searchTerm
            ? true
            : expandedCategories.has(categoryIndex);

        const categoryCard = document.createElement("div");
        categoryCard.className = "category-card";

        const categoryButton = document.createElement("button");
        categoryButton.className = "category-button";
        categoryButton.type = "button";
        categoryButton.setAttribute("aria-expanded", isExpanded);

        const categoryName = document.createElement("span");
        categoryName.textContent = category.name;

        const categoryCount = document.createElement("span");
        categoryCount.className = "category-count";
        categoryCount.textContent =
            `${matchingCallings.length} calling${matchingCallings.length === 1 ? "" : "s"}`;

        categoryName.appendChild(categoryCount);

        const arrow = document.createElement("span");
        arrow.className = "category-arrow";
        arrow.textContent = "›";

        categoryButton.appendChild(categoryName);
        categoryButton.appendChild(arrow);

        categoryButton.addEventListener("click", () => {
            if (expandedCategories.has(categoryIndex)) {
                expandedCategories.delete(categoryIndex);
            }
            else {
                expandedCategories.add(categoryIndex);
            }

            renderDirectory();
        });

        categoryCard.appendChild(categoryButton);

        if (isExpanded) {
            const callingList = document.createElement("div");
            callingList.className = "calling-list";

            matchingCallings.forEach(calling => {
                const callingButton = document.createElement("button");
                callingButton.className = "calling-button";
                callingButton.type = "button";
                callingButton.textContent = calling.title;

                callingButton.addEventListener("click", () => {
                    showCalling(calling);
                });

                callingList.appendChild(callingButton);
            });

            categoryCard.appendChild(callingList);
        }

        categoryList.appendChild(categoryCard);
    });

    if (!hasResults) {
        categoryList.innerHTML =
            '<p class="empty-message">No matching callings found.</p>';
    }
}

function showCalling(calling) {
    callingContent.innerHTML = "";

    const title = document.createElement("h2");
    title.textContent = calling.title;
    callingContent.appendChild(title);

    calling.sections.forEach(section => {
        const sectionElement = document.createElement("section");
        sectionElement.className = "calling-section";

        if (section.heading) {
            const heading = document.createElement("h3");
            heading.textContent = section.heading;
            sectionElement.appendChild(heading);
        }

        if (section.blocks) {
            section.blocks.forEach(block => {
                if (block.type === "paragraph") {
                    const paragraph = document.createElement("p");
                    paragraph.textContent = block.text;
                    sectionElement.appendChild(paragraph);
                }

                if (block.type === "list") {
                    const list = document.createElement(
                        block.ordered ? "ol" : "ul"
                    );

                    block.items.forEach(item => {
                        const listItem = document.createElement("li");
                        listItem.textContent = item;
                        list.appendChild(listItem);
                    });

                    sectionElement.appendChild(list);
                }
            });
        }
        else if (section.paragraphs) {
            section.paragraphs.forEach(text => {
                const paragraph = document.createElement("p");
                paragraph.textContent = text;
                sectionElement.appendChild(paragraph);
            });
        }

        if (section.lists) {
            section.lists.forEach(listData => {
                const list = document.createElement(
                    listData.ordered ? "ol" : "ul"
                );

                listData.items.forEach(item => {
                    const listItem = document.createElement("li");
                    listItem.textContent = item;
                    list.appendChild(listItem);
                });

                sectionElement.appendChild(list);
            });
        }

        callingContent.appendChild(sectionElement);
    });

    const handbook = document.createElement("div");
    handbook.className = "handbook-reference";

    const handbookLabel = calling.handbookReference?.label || "General Handbook";
    const handbookUrl = calling.handbookReference?.url;

    if (handbookUrl) {
        const handbookLink = document.createElement("a");
        handbookLink.href = handbookUrl;
        handbookLink.textContent = handbookLabel;
        handbookLink.target = "_blank";
        handbookLink.rel = "noopener noreferrer";
        handbook.appendChild(handbookLink);
    }
    else {
        const handbookText = document.createElement("span");
        handbookText.textContent = handbookLabel;
        handbook.appendChild(handbookText);
    }

    callingContent.appendChild(handbook);

    directoryView.hidden = true;
    detailView.hidden = false;

    window.scrollTo(0, 0);
}

function returnToDirectory() {
    detailView.hidden = true;
    directoryView.hidden = false;

    window.scrollTo(0, 0);
}

searchInput.addEventListener("input", () => {
    renderDirectory();
});

backButton.addEventListener("click", () => {
    returnToDirectory();
});

loadCallings();

if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
        navigator.serviceWorker.register("service-worker.js")
            .catch(error => {
                console.error("Service worker registration failed:", error);
            });
    });
}
