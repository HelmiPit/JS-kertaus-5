const apiURL = 'https://media1.edu.metropolia.fi/restaurant/api/v1';

const menuDialog = document.querySelector('#menu');

const options = {
  enableHighAccuracy: true,
  timeout: 5000,
  maximumAge: 0,
};

let restaurants = [];

function distance(restaurantLocation, myLocation) {
  return Math.sqrt(
    (restaurantLocation[0] - myLocation[0]) ** 2 +
      (restaurantLocation[1] - myLocation[1]) ** 2
  );
}

async function getRestaurants() {
  try {
    restaurants = await fetchData(apiURL + '/restaurants');

    navigator.geolocation.getCurrentPosition(success, error, options);
  } catch (error) {
    console.error(error.message);

    document.querySelector('table').innerHTML =
      '<tr><td>Could not load restaurants.</td></tr>';
  }
}

function renderRestaurants() {
  const target = document.querySelector('table');

  target.innerHTML = `
    <tr>
      <th>Name</th>
      <th>Address</th>
      <th>Company</th>
      <th>City</th>
    </tr>
  `;

  for (const restaurant of restaurants) {
    const tr = document.createElement('tr');

    const nameTd = document.createElement('td');
    nameTd.innerText = restaurant.name;

    const addressTd = document.createElement('td');
    addressTd.innerText = restaurant.address;

    const companyTd = document.createElement('td');
    companyTd.innerText = restaurant.company;

    const cityTd = document.createElement('td');
    cityTd.innerText = restaurant.city;

    tr.append(nameTd, addressTd, companyTd, cityTd);

    // When restaurant is clicked
    tr.addEventListener('click', async function () {
      // Remove highlight from other rows
      for (const row of document.querySelectorAll('tr')) {
        row.classList.remove('highlight');
      }

      tr.classList.add('highlight');

      menuDialog.innerHTML = '<p>Loading menu...</p>';
      menuDialog.showModal();

      try {
        const dailyMenu = await fetchData(
          `${apiURL}/restaurants/daily/${restaurant._id}/fi`
        );

        menuDialog.innerHTML = '';

        const restaurantInfo = document.createElement('div');

        restaurantInfo.innerHTML = `
          <h2>${restaurant.name}</h2>
          <p><strong>Address:</strong> ${restaurant.address}</p>
          <p><strong>City:</strong> ${restaurant.city}</p>
          <p><strong>Company:</strong> ${restaurant.company}</p>
          <p><strong>Phone:</strong> ${restaurant.phone}</p>
        `;

        menuDialog.append(restaurantInfo);

        const menuTitle = document.createElement('h3');
        menuTitle.innerText = "Today's menu";

        menuDialog.append(menuTitle);

        if (dailyMenu.courses && dailyMenu.courses.length > 0) {
          for (const course of dailyMenu.courses) {
            const courseElement = document.createElement('p');

            courseElement.innerText = course.name;

            menuDialog.append(courseElement);
          }
        } else {
          const noMenu = document.createElement('p');

          noMenu.innerText = 'No menu available for today.';

          menuDialog.append(noMenu);
        }

        const closeButton = document.createElement('button');

        closeButton.innerText = 'Close';

        closeButton.addEventListener('click', function () {
          menuDialog.close();
        });

        menuDialog.append(closeButton);
      } catch (error) {
        console.error(error.message);

        menuDialog.innerHTML = `
          <h2>${restaurant.name}</h2>
          <p>Could not load today's menu.</p>
          <p>Please try again later.</p>
        `;

        const closeButton = document.createElement('button');

        closeButton.innerText = 'Close';

        closeButton.addEventListener('click', function () {
          menuDialog.close();
        });

        menuDialog.append(closeButton);
      }
    });

    target.append(tr);
  }
}

function success(pos) {
  const crd = pos.coords;

  restaurants.sort(function (a, b) {
    const distanceA = distance(a.location.coordinates, [
      crd.longitude,
      crd.latitude,
    ]);

    const distanceB = distance(b.location.coordinates, [
      crd.longitude,
      crd.latitude,
    ]);

    return distanceA - distanceB;
  });

  renderRestaurants();
}

function error(err) {
  console.warn(`ERROR(${err.code}): ${err.message}`);

  renderRestaurants();
}

getRestaurants();
