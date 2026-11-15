const orderParams = new URLSearchParams(window.location.search);
const bikeName = orderParams.get("name");
const bikePrice = Number(orderParams.get("price"));
const bikeImageClass = orderParams.get("image");
const bikeAlt = orderParams.get("alt");
const bikeImages = {
  "image-mtb-26": { src: "img/MTB-26.jpg", width: 933, height: 933 },
  "image-mtb-27-5": { src: "img/MTB-27.jpeg", width: 3024, height: 3024 },
  "image-pro-action-tosca": { src: "img/Pro%20Action%20Tosca.jpg", width: 3024, height: 3024 },
  "image-pro-action-kuning": { src: "img/Pro%20Action%20Kuning.jpg", width: 3024, height: 3024 },
  "image-kalcer-merah": { src: "img/Kalcer%20Merah.jpg", width: 3024, height: 3024 },
  "image-kalcer-black-pink": { src: "img/Kalcer%20Black%20Pink.jpg", width: 3024, height: 3024 },
  "image-kalcer-biru": { src: "img/Kalcer%20Biru.jpg", width: 3024, height: 3024 },
  "image-mtb-26-evergreen": { src: "img/MTB%2026%20Evergreen.jpg", width: 1280, height: 1280 },
  "image-mtb-26-genio": { src: "img/MTB%2026%20Genio.jpg", width: 1280, height: 1280 },
  "image-mtb-26-mazara-black-red": { src: "img/MTB%2026%20Mazara%20Black-Red.jpg", width: 1600, height: 1600 },
  "image-mtb-26-mazara-grey": { src: "img/MTB%2026%20Mazara%20Grey.jpg", width: 1280, height: 1280 }
};

const orderLayout = document.querySelector("#order-layout");
const orderError = document.querySelector("#order-error");
const orderForm = document.querySelector("#order-form");
const rentalDurationGroup = document.querySelector("#rental-hours");
const rentalDurationOptions = [...document.querySelectorAll(".rental-duration-option")];
const rentalDurationInput = document.querySelector("#rental-hours-value");
const orderTotalPrice = document.querySelector("#order-total-price");
const orderBikePrice = document.querySelector("#order-bike-price");
const orderBikeDuration = document.querySelector("#order-bike-duration");
const orderBikeImage = document.querySelector("#order-bike-image");
const currencyFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0
});
const whatsappNumber = "62882000513178";

function updateTotal() {
  const selectedOption = getSelectedRentalDuration();
  const duration = Number(selectedOption.dataset.duration);
  const price = Number(selectedOption.dataset.price);

  if (!duration || !Number.isSafeInteger(price) || price <= 0) {
    orderBikePrice.textContent = "Pilih durasi";
    orderBikeDuration.textContent = "";
    orderTotalPrice.textContent = "-";
    return;
  }

  orderBikePrice.textContent = currencyFormatter.format(price);
  orderBikeDuration.textContent = `/ ${duration} jam`;
  orderTotalPrice.textContent = currencyFormatter.format(price);
}

function getSelectedRentalDuration() {
  return rentalDurationOptions.find((option) => option.getAttribute("aria-checked") === "true");
}

function selectRentalDuration(option) {
  for (const durationOption of rentalDurationOptions) {
    const isSelected = durationOption === option;
    durationOption.setAttribute("aria-checked", String(isSelected));
    durationOption.tabIndex = isSelected ? 0 : -1;
  }

  rentalDurationInput.value = option.dataset.duration;
  updateTotal();
}

if (
  bikeName &&
  Number.isSafeInteger(bikePrice) &&
  bikePrice > 0 &&
  Object.hasOwn(bikeImages, bikeImageClass)
) {
  const bikeImage = bikeImages[bikeImageClass];
  orderBikeImage.href = bikeImage.src;
  orderBikeImage.dataset.pswpWidth = String(bikeImage.width);
  orderBikeImage.dataset.pswpHeight = String(bikeImage.height);
  orderBikeImage.dataset.pswpCaption = bikeName;
  orderBikeImage.classList.add(bikeImageClass);
  orderBikeImage.setAttribute("aria-label", `${bikeAlt || `Foto ${bikeName}`}. Ketuk atau klik untuk memperbesar.`);
  document.querySelector("#order-bike-name").textContent = bikeName;
  orderLayout.hidden = false;

  rentalDurationGroup.addEventListener("click", (event) => {
    const option = event.target.closest(".rental-duration-option");
    if (option && rentalDurationGroup.contains(option)) {
      selectRentalDuration(option);
      option.focus();
    }
  });
  rentalDurationGroup.addEventListener("keydown", (event) => {
    const currentIndex = rentalDurationOptions.indexOf(event.target);
    if (currentIndex === -1) {
      return;
    }

    let nextIndex = currentIndex;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      nextIndex = (currentIndex + 1) % rentalDurationOptions.length;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      nextIndex = (currentIndex - 1 + rentalDurationOptions.length) % rentalDurationOptions.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = rentalDurationOptions.length - 1;
    } else if (event.key !== " " && event.key !== "Enter") {
      return;
    }

    event.preventDefault();
    const option = rentalDurationOptions[nextIndex];
    selectRentalDuration(option);
    option.focus();
  });
  updateTotal();

  orderForm.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!orderForm.reportValidity()) {
      return;
    }

    const formData = new FormData(orderForm);
    const customerName = String(formData.get("customerName")).trim();
    const customerPhone = String(formData.get("customerPhone")).trim();
    const bookingTime = String(formData.get("bookingTime")).trim();
    const rentalDate = String(formData.get("rentalDate"));
    const selectedOption = getSelectedRentalDuration();
    const rentalHours = Number(formData.get("rentalHours"));
    const rentalPrice = Number(selectedOption.dataset.price);
    const total = currencyFormatter.format(rentalPrice);
    const message = [
      "Halo PedalPOP, saya ingin memesan sepeda:",
      ``,
      `Nama : ${customerName}`,
      `Nomor WhatsApp : ${customerPhone}`,
      ``,
      `Sepeda : ${bikeName}`,
      `Tarif : ${total} / ${rentalHours} jam`,
      `Jam booking : ${bookingTime}`,
      `Tanggal sewa : ${rentalDate}`,
      `Durasi : ${rentalHours} jam`,
      ``,
      `Total : ${total}`
    ].join("\n");

    window.open(
      `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer"
    );
  });
} else {
  orderError.hidden = false;
  orderForm.hidden = true;
}

if (window.lucide) {
  window.lucide.createIcons();
}
