$(function () {
  var $form = $("#regForm");
 
  // Today's date is the latest allowed date of birth
  $("#dob").attr("max", new Date().toISOString().split("T")[0]);
 
  // USN in capitals, mobile number digits only
  $("#usn").on("input", function () { this.value = this.value.toUpperCase().replace(/[^A-Z0-9]/g, ""); });
  $("#phone").on("input", function () { this.value = this.value.replace(/\D/g, ""); });
 
  // Address character counter
  $("#address").on("input", function () { $("#count").text(this.value.length); });
 
  // Show age under the date of birth
  $("#dob").on("change", function () {
    var age = ageFrom(this.value);
    $("#ageHint").text(this.value && age >= 0 ? "Age: " + age + " years" : "");
  });
 
  function ageFrom(value) {
    if (!value) return -1;
    var d = new Date(value), t = new Date();
    var age = t.getFullYear() - d.getFullYear();
    var m = t.getMonth() - d.getMonth();
    if (m < 0 || (m === 0 && t.getDate() < d.getDate())) age--;
    return age;
  }
 
  function setError($el, msg) {
    var $field = $el.closest(".field");
    $field.find(".err").text(msg);
    $el.addClass("invalid");
    return false;
  }
 
  function validate() {
    var ok = true, first = null;
    $(".err").text("");
    $(".invalid").removeClass("invalid");
 
    function bad($el, msg) {
      setError($el, msg);
      ok = false;
      if (!first) first = $el;
    }
 
    var name = $.trim($("#name").val());
    if (!/^[A-Za-z][A-Za-z .'-]{2,59}$/.test(name)) bad($("#name"), "Enter your name using letters only (3 to 60 characters).");
 
    if (!/^1MV\d{2}[A-Z]{2}\d{3}$/.test($("#usn").val())) bad($("#usn"), "USN format is 1MV24CS000.");
 
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test($.trim($("#email").val()))) bad($("#email"), "Enter a valid email address.");
 
    if (!/^[6-9]\d{9}$/.test($("#phone").val())) bad($("#phone"), "Enter a 10 digit mobile number starting with 6, 7, 8 or 9.");
 
    var age = ageFrom($("#dob").val());
    if (!$("#dob").val()) bad($("#dob"), "Select your date of birth.");
    else if (age < 15 || age > 60) bad($("#dob"), "Date of birth gives an age outside 15 to 60 years.");
 
    if (!$("input[name=gender]:checked").length) bad($("input[name=gender]").first(), "Select a gender.");
    if (!$("#branch").val()) bad($("#branch"), "Select your branch.");
    if (!$("#semester").val()) bad($("#semester"), "Select your semester.");
    if (!$("input[name='tracks[]']:checked").length) bad($("input[name='tracks[]']").first(), "Choose at least one track.");
 
    if ($.trim($("#address").val()).length < 10) bad($("#address"), "Address must be at least 10 characters.");
    if (!$("#agree").is(":checked")) bad($("#agree"), "You must confirm the information is correct.");
 
    if (first) first[0].scrollIntoView({ behavior: "smooth", block: "center" });
    return ok;
  }
 
  // Clear a field's error as soon as it is edited
  $form.on("input change", "input,select,textarea", function () {
    $(this).removeClass("invalid").closest(".field").find(".err").text("");
  });
 
  $form.on("reset", function () {
    $(".err").text("");
    $(".invalid").removeClass("invalid");
    $("#ageHint").text("");
    $("#count").text(0);
  });
 
  $form.on("submit", function (e) {
    e.preventDefault();
    if (!validate()) return;
 
    var $btn = $("#submitBtn").prop("disabled", true).text("Submitting...");
 
    $.ajax({
      url: $form.attr("action"),
      method: "POST",
      data: $form.serialize(),
      dataType: "json"
    }).done(function (res) {
      if (res.ok) {
        showResult(res.html);
      } else {
        showServerErrors(res.errors || ["The server rejected the form."]);
      }
    }).fail(function () {
      showServerErrors(["Could not reach the server. Please try again."]);
    }).always(function () {
      $btn.prop("disabled", false).text("Submit");
    });
  });
 
  function showResult(html) {
    $("#formCard").hide();
    $("#resultCard").html(html).fadeIn(250);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
 
  function showServerErrors(list) {
    $(".errlist").remove();
    var $box = $('<div class="errlist"><b>Please fix the following:</b><ul></ul></div>');
    $.each(list, function (_, msg) { $box.find("ul").append($("<li>").text(msg)); });
    $form.before($box);
  }
 
  // Buttons inside the result card are added later, so delegate
  $("#resultCard").on("click", "#printBtn", function () { window.print(); });
  $("#resultCard").on("click", "#newBtn", function () {
    $("#resultCard").hide().empty();
    $form[0].reset();
    $(".errlist").remove();
    $("#formCard").fadeIn(200);
  });
});
