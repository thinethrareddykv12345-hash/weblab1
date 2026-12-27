$(function () {
  // Mobile menu
  $("#menuBtn").on("click", function () { $("nav").toggleClass("open"); });
 
  // Mark the current page in the navigation
  var page = location.pathname.split("/").pop() || "index.html";
  $("nav a").each(function () {
    if ($(this).attr("href") === page) $(this).addClass("active");
  });
 
  // Dark mode, remembered between visits
  if (localStorage.getItem("theme") === "dark") $("body").addClass("dark");
  $("#themeBtn").on("click", function () {
    $("body").toggleClass("dark");
    localStorage.setItem("theme", $("body").hasClass("dark") ? "dark" : "light");
  });
 
  // Animate skill bars once they are visible
  function showSkills() {
    $(".fill").each(function () {
      var $f = $(this);
      if ($f.data("done")) return;
      var top = $f.offset().top, view = $(window).scrollTop() + $(window).height();
      if (top < view) { $f.css("width", $f.data("level") + "%").data("done", true); }
    });
  }
  showSkills();
  $(window).on("scroll", function () {
    showSkills();
    $("#topBtn").toggle($(this).scrollTop() > 300);
  });
  $("#topBtn").on("click", function () { $("html,body").animate({ scrollTop: 0 }, 400); });
 
  // Print / save as PDF
  $("#printBtn").on("click", function () { window.print(); });
 
  // Contact form validation
  $("#contactForm").on("submit", function (e) {
    e.preventDefault();
    var ok = true;
    $(".err").text("");
    $("input,textarea").removeClass("invalid");
 
    function fail(id, msg) { $("#" + id).addClass("invalid").next(".err").text(msg); ok = false; }
 
    var name = $.trim($("#cname").val());
    var email = $.trim($("#cemail").val());
    var msg = $.trim($("#cmsg").val());
 
    if (name.length < 3) fail("cname", "Enter your full name (at least 3 characters).");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail("cemail", "Enter a valid email address.");
    if (msg.length < 10) fail("cmsg", "Message should be at least 10 characters.");
 
    if (ok) {
      $("#formMsg").text("Thank you, " + name + ". Your message has been recorded.").slideDown();
      this.reset();
    }
  });
});
