// Markup follows the examples in the Bootstrap 5.3 documentation.
export const fixtures = {
  modal: `<button id="trigger" class="btn btn-primary" data-bs-toggle="modal" data-bs-target="#m">Open</button>
    <a href="#" id="behind">Behind</a>
    <div class="modal fade" id="m" tabindex="-1" aria-labelledby="t" aria-hidden="true"><div class="modal-dialog"><div class="modal-content">
      <div class="modal-header"><h1 class="modal-title fs-5" id="t">Title</h1><button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button></div>
      <div class="modal-body">Body</div>
      <div class="modal-footer"><button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button></div>
    </div></div></div>`,
  offcanvas: `<button id="trigger" class="btn btn-primary" data-bs-toggle="offcanvas" data-bs-target="#o">Open</button>
    <div class="offcanvas offcanvas-start" tabindex="-1" id="o" aria-labelledby="t"><div class="offcanvas-header"><h5 id="t">Title</h5>
      <button type="button" class="btn-close" data-bs-dismiss="offcanvas" aria-label="Close"></button></div><div class="offcanvas-body"><a href="#">Link</a></div></div>`,
  dropdown: `<div class="dropdown"><button id="trigger" class="btn btn-secondary dropdown-toggle" type="button" data-bs-toggle="dropdown" aria-expanded="false">Menu</button>
    <ul class="dropdown-menu"><li><a class="dropdown-item" href="#">Alpha</a></li><li><a class="dropdown-item" href="#">Bravo</a></li><li><a class="dropdown-item" href="#">Charlie</a></li></ul></div>`,
  tabs: `<ul class="nav nav-tabs" role="tablist">
    <li class="nav-item" role="presentation"><button class="nav-link active" id="t1" data-bs-toggle="tab" data-bs-target="#p1" type="button" role="tab" aria-controls="p1" aria-selected="true">One</button></li>
    <li class="nav-item" role="presentation"><button class="nav-link" id="t2" data-bs-toggle="tab" data-bs-target="#p2" type="button" role="tab" aria-controls="p2" aria-selected="false">Two</button></li>
    <li class="nav-item" role="presentation"><button class="nav-link" id="t3" data-bs-toggle="tab" data-bs-target="#p3" type="button" role="tab" aria-controls="p3" aria-selected="false">Three</button></li></ul>
    <div class="tab-content"><div class="tab-pane fade show active" id="p1" role="tabpanel" aria-labelledby="t1" tabindex="0">1</div>
    <div class="tab-pane fade" id="p2" role="tabpanel" aria-labelledby="t2" tabindex="0">2</div><div class="tab-pane fade" id="p3" role="tabpanel" aria-labelledby="t3" tabindex="0">3</div></div>`,
  accordion: `<div class="accordion" id="a">
    <div class="accordion-item"><h2 class="accordion-header"><button id="trigger" class="accordion-button" type="button" data-bs-toggle="collapse" data-bs-target="#c1" aria-expanded="true" aria-controls="c1">One</button></h2><div id="c1" class="accordion-collapse collapse show" data-bs-parent="#a"><div class="accordion-body">1</div></div></div>
    <div class="accordion-item"><h2 class="accordion-header"><button class="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#c2" aria-expanded="false" aria-controls="c2">Two</button></h2><div id="c2" class="accordion-collapse collapse" data-bs-parent="#a"><div class="accordion-body">2</div></div></div></div>`,
  tooltip: `<button id="trigger" type="button" class="btn btn-secondary" data-bs-toggle="tooltip" data-bs-title="Hint">Button</button>`,
  popover: `<button id="trigger" type="button" class="btn btn-secondary" data-bs-toggle="popover" data-bs-title="Title" data-bs-content="Content">Button</button>`,
  carousel: `<div id="car" class="carousel slide" data-bs-ride="carousel" data-bs-interval="600"><div class="carousel-inner"><div class="carousel-item active">One</div><div class="carousel-item">Two</div><div class="carousel-item">Three</div></div>
    <button class="carousel-control-prev" type="button" data-bs-target="#car" data-bs-slide="prev"><span class="carousel-control-prev-icon" aria-hidden="true"></span><span class="visually-hidden">Previous</span></button></div>`,
  theming: `<button class="btn btn-primary" id="button">Button</button> <a href="#" id="link">Link</a>
    <input class="form-check-input" type="checkbox" id="check" checked aria-label="check">
    <ul class="nav nav-pills"><li class="nav-item"><a class="nav-link active" id="pill" href="#">Pill</a></li></ul>
    <div class="progress"><div class="progress-bar w-50" id="bar"></div></div>
    <ul class="pagination"><li class="page-item active"><a class="page-link" id="page" href="#">1</a></li></ul>`,
  focus: `<div class="p-4"><button class="btn btn-primary" id="button">Button</button></div>
    <div class="p-4"><input class="form-control" id="input" aria-label="field"></div>
    <div class="p-4"><input class="form-check-input" type="checkbox" id="check" aria-label="check"></div>
    <div class="p-4"><button type="button" class="btn-close" id="close" aria-label="Close"></button></div>`,
  forms: `<form class="was-validated p-3" novalidate><label for="f" class="form-label">Email</label><input class="form-control" type="email" id="f" required><div class="invalid-feedback">Enter an email.</div>
    <input class="form-check-input" type="checkbox" id="check" aria-label="check"></form>`,
  contrast: ['primary', 'secondary', 'success', 'danger', 'warning', 'info', 'light', 'dark'].map((v) =>
    `<p><button class="btn btn-${v}">Button ${v}</button> <button class="btn btn-outline-${v}">Outline ${v}</button>
    <span class="badge text-bg-${v}">Badge ${v}</span> <span class="text-${v}">Text ${v}</span></p><div class="alert alert-${v}">Alert ${v} with <a href="#" class="alert-link">a link</a></div>`).join('') +
    '<p class="text-body-secondary">Secondary</p><p class="text-body-tertiary">Tertiary</p><input class="form-control" placeholder="Placeholder" aria-label="p">',
};
