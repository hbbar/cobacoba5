(function () {
  'use strict';

  // ===== DATA CONTROLLER =====
  var DataController = (function () {
    var categories = [];
    var menuItems = [];

    // TODO: STEP 0 - Declare a variable called 'allCategories' to cache categories
    var allCategories = null;

    var loadJSON = function (url) {
      return new Promise(function (resolve, reject) {
        var xhr = new XMLHttpRequest();
        xhr.open('GET', url, true);
        xhr.onreadystatechange = function () {
          if (xhr.readyState === 4) {
            if (xhr.status === 200 || xhr.status === 0) {
              resolve(JSON.parse(xhr.responseText));
            } else {
              reject(new Error('Failed to load: ' + url));
            }
          }
        };
        xhr.send();
      });
    };

    return {
      // TODO: STEP 1 - Load all categories from data/categories.json
      getCategories: function () {
        if (allCategories) {
          return Promise.resolve(allCategories);
        }
        return loadJSON('data/categories.json').then(function (data) {
          allCategories = data;
          return allCategories;
        });
      },

      // TODO: STEP 2 - Get a random category short_name from allCategories
      getRandomCategoryShortName: function () {
        return this.getCategories().then(function (cats) {
          var randomIndex = Math.floor(Math.random() * cats.length);
          return cats[randomIndex].short_name;
        });
      },

      getMenuItemsByCategory: function (categoryShortName) {
        return loadJSON('data/menu_items.json').then(function (items) {
          return items.filter(function (item) {
            return item.category.short_name === categoryShortName;
          });
        });
      }
    };
  })();

  // ===== UI CONTROLLER =====
  var UIController = (function () {
    return {
      showHome: function (homeSnippet) {
        document.querySelector('#main-content').innerHTML = homeSnippet;
      },

      showMenuItems: function (items, categoryName) {
        var html = '<div class="category-header"><h2>' + categoryName + '</h2></div>';
        html += '<div class="menu-items">';
        if (items.length === 0) {
          html += '<p class="no-items">No items found in this category.</p>';
        } else {
          items.forEach(function (item) {
            html += '<div class="menu-item">';
            html += '<div class="menu-item-name">' + item.name + '</div>';
            html += '<div class="menu-item-desc">' + item.description + '</div>';
            html += '<div class="menu-item-price">';
            if (item.price_small) {
              html += '<span class="price-label">Small:</span> $' + item.price_small.toFixed(2) + ' &nbsp; ';
            }
            html += '<span class="price-label">Large:</span> $' + item.price_large.toFixed(2);
            html += '</div>';
            html += '</div>';
          });
        }
        html += '</div>';
        document.querySelector('#main-content').innerHTML = html;
      },

      showMap: function () {
        var html = '<div class="map-container">';
        html += '<h2>Find Us</h2>';
        html += '<div class="map-placeholder">';
        html += '<p>📍 123 Gourmet Street, Food City, FC 10001</p>';
        html += '<p>📞 (555) 123-4567</p>';
        html += '<p>🕐 Mon–Sun: 11:00 AM – 10:00 PM</p>';
        html += '</div>';
        html += '</div>';
        document.querySelector('#main-content').innerHTML = html;
      },

      showError: function (msg) {
        document.querySelector('#main-content').innerHTML =
          '<div class="error-msg"><p>⚠️ ' + msg + '</p></div>';
      }
    };
  })();

  // ===== APP CONTROLLER =====
  var AppController = (function (dc, ui) {

    // TODO: STEP 3 - Load home snippet and inject random category short_name
    var loadHome = function () {
      var xhr = new XMLHttpRequest();
      xhr.open('GET', 'snippets/home-snippet.html', true);
      xhr.onreadystatechange = function () {
        if (xhr.readyState === 4 && (xhr.status === 200 || xhr.status === 0)) {
          var snippet = xhr.responseText;

          // TODO: STEP 4 - Replace {{randomCategoryShortName}} with actual random category
          dc.getRandomCategoryShortName().then(function (shortName) {
            var finalSnippet = snippet.replace('{{randomCategoryShortName}}', "'" + shortName + "'");
            ui.showHome(finalSnippet);
          }).catch(function (err) {
            ui.showError('Could not load categories: ' + err.message);
          });
        }
      };
      xhr.send();
    };

    return {
      init: function () {
        loadHome();

        // Make logo clickable to go back home
        document.querySelector('#restaurant-logo').addEventListener('click', function (e) {
          e.preventDefault();
          loadHome();
        });
      },

      loadMenuItems: function (categoryShortName) {
        dc.getCategories().then(function (cats) {
          var cat = cats.find(function (c) { return c.short_name === categoryShortName; });
          var catName = cat ? cat.name : categoryShortName;
          return dc.getMenuItemsByCategory(categoryShortName).then(function (items) {
            ui.showMenuItems(items, catName);
          });
        }).catch(function (err) {
          ui.showError('Could not load menu: ' + err.message);
        });
      },

      showMap: function () {
        ui.showMap();
      }
    };

  })(DataController, UIController);

  // Expose $dc globally so home-snippet.html inline onclick works
  window.$dc = AppController;

  // Boot
  document.addEventListener('DOMContentLoaded', function () {
    AppController.init();
  });

})();
