
package com.example.CarWashManagementSystem.controllers;

import java.io.ByteArrayOutputStream;
import java.text.DecimalFormat;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.time.temporal.WeekFields;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import com.example.CarWashManagementSystem.dto.UserDto;
import com.example.CarWashManagementSystem.entities.CarWashRecord;
import com.example.CarWashManagementSystem.entities.Role;
import com.example.CarWashManagementSystem.entities.User;
import com.example.CarWashManagementSystem.repositories.CarWashRecordRepository;
import com.example.CarWashManagementSystem.repositories.UserRepository;
import com.example.CarWashManagementSystem.services.CarServicesService;
import com.example.CarWashManagementSystem.services.ManagerService;
import com.example.CarWashManagementSystem.services.ReceptnService;

import com.itextpdf.text.BaseColor;
import com.itextpdf.text.Document;
import com.itextpdf.text.DocumentException;
import com.itextpdf.text.Element;
import com.itextpdf.text.Font;
import com.itextpdf.text.PageSize;
import com.itextpdf.text.Paragraph;
import com.itextpdf.text.Phrase;
import com.itextpdf.text.pdf.PdfPCell;
import com.itextpdf.text.pdf.PdfPTable;
import com.itextpdf.text.pdf.PdfWriter;


@RestController
@RequestMapping("/cwms/manager")
public class ManagerController {

    @Autowired
    private CarWashRecordRepository carWashRecordRepo;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ReceptnService receptnService;

    @Autowired
    private ManagerService managerService;

    @Autowired
    private CarServicesService carServicesService;


    // =========================================================
    // GET CURRENT LOGGED-IN MANAGER
    // =========================================================

    private User getLoggedInManager() {

        Authentication authentication =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication();

        String email = authentication.getName();

        User manager = userRepository
                .findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Manager not found"));

        if (manager.getRole() != Role.MANAGER) {

            throw new RuntimeException(
                    "User is not a Manager");
        }

        return manager;
    }


    // =========================================================
    // GENERATE PDF REPORT
    // =========================================================

    private byte[] generatePdf(
            List<CarWashRecord> records,
            String type,
            String date,
            String week,
            String month,
            String year,
            String startDate,
            String endDate
    ) throws DocumentException {

        ByteArrayOutputStream outputStream =
                new ByteArrayOutputStream();

        Document document = new Document(
                PageSize.A4.rotate(),
                25, 25, 25, 25
        );

        PdfWriter.getInstance(document, outputStream);

        document.open();

        // FONTS

        Font titleFont = new Font(
                Font.FontFamily.HELVETICA,
                18,
                Font.BOLD,
                new BaseColor(35, 75, 125)
        );

        Font normalFont = new Font(
                Font.FontFamily.HELVETICA,
                10,
                Font.NORMAL
        );

        Font headerFont = new Font(
                Font.FontFamily.HELVETICA,
                8,
                Font.BOLD,
                BaseColor.WHITE
        );

        Font cellFont = new Font(
                Font.FontFamily.HELVETICA,
                7,
                Font.NORMAL
        );

        DecimalFormat moneyFormat =
                new DecimalFormat("#,##0.00");

        DateTimeFormatter dateTimeFormat =
                DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");


        // =====================================================
        // REPORT HEADER
        // =====================================================

        Paragraph title = new Paragraph(
                "CAR WASH MANAGEMENT SYSTEM",
                titleFont
        );

        title.setAlignment(Element.ALIGN_CENTER);
        document.add(title);

        Paragraph subtitle = new Paragraph(
                "CAR WASH DETAILED REPORT",
                new Font(
                        Font.FontFamily.HELVETICA,
                        12,
                        Font.BOLD
                )
        );

        subtitle.setAlignment(Element.ALIGN_CENTER);
        document.add(subtitle);

        document.add(new Paragraph(" "));

        document.add(new Paragraph(
                "Report Type: " + type.toUpperCase(),
                normalFont
        ));
        
        String reportPeriod = "";

        switch (type.toLowerCase()) {

            case "daily":
                reportPeriod = "Report Date: " + date;
                break;

            case "weekly":
                reportPeriod = "Report Week: " + week;
                break;

            case "monthly":
                reportPeriod = "Report Month: " + month;
                break;

            case "yearly":
                reportPeriod = "Report Year: " + year;
                break;

            case "interval":
                reportPeriod = "Report Period: " + startDate
                        + " to " + endDate;
                break;

            case "all":
                reportPeriod = "Report Period: All Records";
                break;

            default:
                reportPeriod = "Report Period: Not Specified";
                break;
        }

        document.add(new Paragraph(
                reportPeriod,
                normalFont
        ));

        document.add(new Paragraph(
                "Generated On: " + LocalDateTime.now()
                        .format(dateTimeFormat),
                normalFont
        ));

        document.add(new Paragraph(" "));


        // =====================================================
        // REPORT SUMMARY
        // =====================================================

        int totalCars = records.size();

        long paidCars = records.stream()
                .filter(CarWashRecord::isPaid)
                .count();

        long unpaidCars = records.stream()
                .filter(record -> !record.isPaid())
                .count();

        double totalRevenue = records.stream()
                .mapToDouble(record ->
                        record.getTotalPrice() == null
                                ? 0.0
                                : record.getTotalPrice())
                .sum();

        double paidAmount = records.stream()
                .filter(CarWashRecord::isPaid)
                .mapToDouble(record ->
                        record.getTotalPrice() == null
                                ? 0.0
                                : record.getTotalPrice())
                .sum();

        double unpaidAmount = totalRevenue - paidAmount;

        PdfPTable summaryTable = new PdfPTable(5);

        summaryTable.setWidthPercentage(100);

        summaryTable.setWidths(new float[]{
                1.2f, 1f, 1f, 1.3f, 1.3f
        });

        addSummaryCell(
                summaryTable,
                "TOTAL CARS",
                String.valueOf(totalCars),
                headerFont
        );

        addSummaryCell(
                summaryTable,
                "PAID CARS",
                String.valueOf(paidCars),
                headerFont
        );

        addSummaryCell(
                summaryTable,
                "UNPAID CARS",
                String.valueOf(unpaidCars),
                headerFont
        );

        addSummaryCell(
                summaryTable,
                "TOTAL REVENUE",
                "TSh " + moneyFormat.format(totalRevenue),
                headerFont
        );

        addSummaryCell(
                summaryTable,
                "PAID AMOUNT",
                "TSh " + moneyFormat.format(paidAmount),
                headerFont
        );

        document.add(summaryTable);

        document.add(new Paragraph(" "));


        // =====================================================
        // RECORD DETAILS TITLE
        // =====================================================

        Paragraph detailsTitle = new Paragraph(
                "CAR WASH RECORD DETAILS",
                new Font(
                        Font.FontFamily.HELVETICA,
                        11,
                        Font.BOLD
                )
        );

        document.add(detailsTitle);

        document.add(new Paragraph(" "));


        // =====================================================
        // DETAILED RECORDS TABLE
        // =====================================================

        PdfPTable table = new PdfPTable(9);

        table.setWidthPercentage(100);

        table.setWidths(new float[]{
                1.1f, 1.2f, 1.1f, 2.2f,
                1.5f, 1.5f, 1.3f, 1f, 1.2f
        });

        table.setHeaderRows(1);

        String[] headers = {
                "Ticket No",
                "Plate No",
                "Car Model",
                "Services",
                "Time In",
                "Time Out",
                "Total Price",
                "Payment",
                "Car Status"
        };

        for (String header : headers) {

            PdfPCell cell = new PdfPCell(
                    new Phrase(header, headerFont)
            );

            cell.setBackgroundColor(
                    new BaseColor(35, 75, 125)
            );

            cell.setHorizontalAlignment(
                    Element.ALIGN_CENTER
            );

            cell.setVerticalAlignment(
                    Element.ALIGN_MIDDLE
            );

            cell.setPadding(7);

            table.addCell(cell);
        }


        // =====================================================
        // RECORD DATA
        // =====================================================

        if (records == null || records.isEmpty()) {

            PdfPCell emptyCell = new PdfPCell(
                    new Phrase(
                            "No records found for this period.",
                            normalFont
                    )
            );

            emptyCell.setColspan(9);

            emptyCell.setHorizontalAlignment(
                    Element.ALIGN_CENTER
            );

            emptyCell.setPadding(12);

            table.addCell(emptyCell);

        } else {

            for (CarWashRecord record : records) {

                String ticketNo =
                        record.getTicketNo() == null
                                ? "-"
                                : record.getTicketNo();

                String plateNo = "-";
                String carModel = "-";

                if (record.getCar() != null) {

                    plateNo =
                            record.getCar().getPlateNo() == null
                                    ? "-"
                                    : record.getCar().getPlateNo();

                    carModel =
                            record.getCar().getModel() == null
                                    ? "-"
                                    : record.getCar().getModel();
                }

                String services = "-";

                if (record.getServices() != null
                        && !record.getServices().isEmpty()) {

                    services = record.getServices()
                            .stream()
                            .map(service ->
                                    service.getServiceName())
                            .collect(Collectors.joining(", "));
                }

                String timeIn =
                        record.getTimeIn() == null
                                ? "-"
                                : record.getTimeIn()
                                        .format(dateTimeFormat);

                String timeOut =
                        record.getTimeOut() == null
                                ? "-"
                                : record.getTimeOut()
                                        .format(dateTimeFormat);

                String totalPrice =
                        "TSh " + moneyFormat.format(
                                record.getTotalPrice() == null
                                        ? 0.0
                                        : record.getTotalPrice()
                        );

                String paymentStatus =
                        record.isPaid()
                                ? "PAID"
                                : "NOT PAID";

                String carStatus =
                        record.isCarOut()
                                ? "RELEASED"
                                : "NOT RELEASED";

                String[] values = {
                        ticketNo,
                        plateNo,
                        carModel,
                        services,
                        timeIn,
                        timeOut,
                        totalPrice,
                        paymentStatus,
                        carStatus
                };

                for (int i = 0; i < values.length; i++) {

                    PdfPCell cell = new PdfPCell(
                            new Phrase(values[i], cellFont)
                    );

                    cell.setPadding(5);

                    cell.setVerticalAlignment(
                            Element.ALIGN_MIDDLE
                    );

                    if (i == 7) {

                        cell.setHorizontalAlignment(
                                Element.ALIGN_CENTER
                        );

                        cell.setBackgroundColor(
                                record.isPaid()
                                        ? new BaseColor(220, 245, 225)
                                        : new BaseColor(255, 235, 220)
                        );
                    }

                    if (i == 8) {

                        cell.setHorizontalAlignment(
                                Element.ALIGN_CENTER
                        );
                    }

                    table.addCell(cell);
                }
            }
        }

        document.add(table);

        document.add(new Paragraph(" "));


        // =====================================================
        // REPORT FOOTER
        // =====================================================

        Paragraph footer = new Paragraph(
                "Outstanding Amount: TSh "
                        + moneyFormat.format(unpaidAmount),
                new Font(
                        Font.FontFamily.HELVETICA,
                        10,
                        Font.BOLD
                )
        );

        footer.setAlignment(Element.ALIGN_RIGHT);

        document.add(footer);

        document.close();

        return outputStream.toByteArray();
    }


    // =========================================================
    // SUMMARY TABLE CELL HELPER
    // =========================================================

    private void addSummaryCell(
            PdfPTable table,
            String heading,
            String value,
            Font font) {

        PdfPCell cell = new PdfPCell();

        cell.addElement(new Paragraph(
                heading,
                new Font(
                        Font.FontFamily.HELVETICA,
                        8,
                        Font.BOLD,
                        BaseColor.WHITE
                )
        ));

        cell.addElement(new Paragraph(
                value,
                new Font(
                        Font.FontFamily.HELVETICA,
                        10,
                        Font.BOLD,
                        BaseColor.WHITE
                )
        ));

        cell.setBackgroundColor(
                new BaseColor(35, 75, 125)
        );

        cell.setPadding(8);

        cell.setHorizontalAlignment(
                Element.ALIGN_CENTER
        );

        table.addCell(cell);
    }


    // =========================================================
    // FILTER REPORT RECORDS
    // DAILY, WEEKLY, MONTHLY, YEARLY, ALL, INTERVAL
    // =========================================================

    private List<CarWashRecord> filterRecords(

            List<CarWashRecord> records,
            String type,
            String date,
            String week,
            String month,
            String year,
            String startDate,
            String endDate) {

        if (records == null || records.isEmpty()) {
            return List.of();
        }

        // =====================================================
        // ALL-TIME REPORT
        // =====================================================

        if ("all".equalsIgnoreCase(type)) {
            return records;
        }

        LocalDateTime start;
        LocalDateTime end;


        // =====================================================
        // DAILY REPORT
        // =====================================================

        if ("daily".equalsIgnoreCase(type)) {

            if (date == null || date.isBlank()) {
                throw new IllegalArgumentException(
                        "Please provide a report date."
                );
            }

            LocalDate selectedDate = LocalDate.parse(date);

            start = selectedDate.atStartOfDay();

            end = selectedDate.atTime(LocalTime.MAX);


        // =====================================================
        // WEEKLY REPORT
        // =====================================================

        } else if ("weekly".equalsIgnoreCase(type)) {

            if (week == null || week.isBlank()) {
                throw new IllegalArgumentException(
                        "Please provide a report week."
                );
            }

            String[] parts = week.split("-W");

            if (parts.length != 2) {
                throw new IllegalArgumentException(
                        "Invalid report week."
                );
            }

            int selectedYear = Integer.parseInt(parts[0]);

            int weekNumber = Integer.parseInt(parts[1]);

            WeekFields weekFields = WeekFields.ISO;

            LocalDate weekStart = LocalDate
                    .of(selectedYear, 1, 4)
                    .with(
                            weekFields.weekOfWeekBasedYear(),
                            weekNumber
                    )
                    .with(
                            weekFields.dayOfWeek(),
                            1
                    );

            LocalDate weekEnd = weekStart.plusDays(6);

            start = weekStart.atStartOfDay();

            end = weekEnd.atTime(LocalTime.MAX);


        // =====================================================
        // MONTHLY REPORT
        // =====================================================

        } else if ("monthly".equalsIgnoreCase(type)) {

            if (month == null || month.isBlank()) {
                throw new IllegalArgumentException(
                        "Please provide a report month."
                );
            }

            YearMonth selectedMonth = YearMonth.parse(month);

            start = selectedMonth
                    .atDay(1)
                    .atStartOfDay();

            end = selectedMonth
                    .atEndOfMonth()
                    .atTime(LocalTime.MAX);


        // =====================================================
        // YEARLY REPORT
        // =====================================================

        } else if ("yearly".equalsIgnoreCase(type)) {

            if (year == null || year.isBlank()) {
                throw new IllegalArgumentException(
                        "Please provide a report year."
                );
            }

            int selectedYear = Integer.parseInt(year);

            LocalDate yearStart = LocalDate.of(
                    selectedYear,
                    1,
                    1
            );

            LocalDate yearEnd = LocalDate.of(
                    selectedYear,
                    12,
                    31
            );

            start = yearStart.atStartOfDay();

            end = yearEnd.atTime(LocalTime.MAX);


        // =====================================================
        // DATE INTERVAL REPORT
        // =====================================================

        } else if ("interval".equalsIgnoreCase(type)) {

            if (startDate == null || endDate == null
                    || startDate.isBlank() || endDate.isBlank()) {

                throw new IllegalArgumentException(
                        "Please provide both start date and end date."
                );
            }

            LocalDate firstDate = LocalDate.parse(startDate);

            LocalDate lastDate = LocalDate.parse(endDate);

            if (firstDate.isAfter(lastDate)) {

                throw new IllegalArgumentException(
                        "Start date cannot be after end date."
                );
            }

            start = firstDate.atStartOfDay();

            end = lastDate.atTime(LocalTime.MAX);


        } else {

            throw new IllegalArgumentException(
                    "Invalid report type."
            );
        }


        // =====================================================
        // FILTER RECORDS BY DATE
        // =====================================================

        return records.stream()

                .filter(record ->
                        record.getTimeIn() != null
                        && !record.getTimeIn().isBefore(start)
                        && !record.getTimeIn().isAfter(end)
                )

                .toList();
    }


    // =========================================================
    // GET ALL CARS / CAR WASH RECORDS
    // =========================================================

    @GetMapping("/cars")
    public ResponseEntity<?> getAllCars() {

        List<CarWashRecord> records =
                carWashRecordRepo.findAll();

        return ResponseEntity.ok(records);
    }


    // =========================================================
    // GET ALL SERVICES
    // =========================================================

    @GetMapping("/services")
    public ResponseEntity<?> getAllServices() {

        return ResponseEntity.ok(
                carServicesService.getAllServices()
        );
    }


    // =========================================================
    // GET ALL RECEPTIONISTS
    // =========================================================

    @GetMapping("/receptionists")
    public ResponseEntity<?> getAllReceptionists() {

        List<User> receptionists =
                userRepository.findByRole(
                        Role.RECEPTION
                );

        return ResponseEntity.ok(receptionists);
    }


    // =========================================================
    // GET MANAGER SETTINGS / PROFILE
    // =========================================================


@GetMapping("/settings")
public ResponseEntity<?> getSettings() {

    try {

        User manager = getLoggedInManager();

        Map<String, Object> managerData = new HashMap<>();

        managerData.put("id", manager.getId());
        managerData.put("name", manager.getName());
        managerData.put("email", manager.getEmail());
        managerData.put("phone", manager.getPhone());
        managerData.put("role", manager.getRole());

        Map<String, Object> response = new HashMap<>();

        response.put("manager", managerData);

        return ResponseEntity.ok(response);

    } catch (Exception e) {

        e.printStackTrace();

        Map<String, Object> error = new HashMap<>();
        error.put("message", e.getMessage());

        return ResponseEntity.badRequest().body(error);
    }
}



    // =========================================================
    // MANAGER DASHBOARD
    // =========================================================

    @GetMapping("/dashboard")
    public ResponseEntity<?> dashboard() {

        User manager = getLoggedInManager();

        List<CarWashRecord> records =
                carWashRecordRepo.findAll();

        List<User> receptionists =
                userRepository.findByRole(
                        Role.RECEPTION
                );

        Object services =
                carServicesService.getAllServices();

        Map<String, Object> response =
                new HashMap<>();

        Map<String, Object> managerInfo =
                new HashMap<>();

        managerInfo.put("id", manager.getId());
        managerInfo.put("name", manager.getName());
        managerInfo.put("email", manager.getEmail());
        managerInfo.put("phone", manager.getPhone());
        managerInfo.put("role", manager.getRole());

        response.put("manager", managerInfo);
        response.put("records", records);
        response.put("receptionists", receptionists);
        response.put("services", services);

        return ResponseEntity.ok(response);
    }


    // =========================================================
    // ADD RECEPTIONIST
    // =========================================================

    @PostMapping("/receptionist/add")
    public ResponseEntity<?> addReceptionist(
            @RequestBody UserDto userDto) {

        try {

            receptnService.addReceptionist(userDto);

            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body(
                            Map.of(
                                    "message",
                                    "Receptionist added successfully"
                            )
                    );

        } catch (RuntimeException e) {

            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(
                            Map.of(
                                    "message",
                                    e.getMessage()
                            )
                    );
        }
    }


    // =========================================================
    // REMOVE RECEPTIONIST
    // =========================================================

    @DeleteMapping("/receptionist/{id}")
    public ResponseEntity<?> removeReceptionist(
            @PathVariable Long id) {

        try {

            receptnService.removeReceptionist(id);

            return ResponseEntity.ok(
                    Map.of(
                            "message",
                            "Receptionist removed successfully"
                    )
            );

        } catch (RuntimeException e) {

            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(
                            Map.of(
                                    "message",
                                    e.getMessage()
                            )
                    );
        }
    }


    // =========================================================
    // ADD SERVICE
    // =========================================================

    @PostMapping("/services")
    public ResponseEntity<?> addService(
            @RequestBody Map<String, Object> request) {

        try {

            String serviceName =
                    (String) request.get("serviceName");

            Double price =
                    ((Number) request.get("price")).doubleValue();

            carServicesService.addService(
                    serviceName,
                    price
            );

            return ResponseEntity.ok(
                    Map.of(
                            "message",
                            "Service added successfully"
                    )
            );

        } catch (RuntimeException e) {

            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(
                            Map.of(
                                    "message",
                                    e.getMessage()
                            )
                    );
        }
    }


    // =========================================================
    // EDIT SERVICE
    // =========================================================

    @PutMapping("/services/{id}")
    public ResponseEntity<?> updateService(
            @PathVariable Long id,
            @RequestBody Map<String, Object> request) {

        try {

            String serviceName =
                    (String) request.get("serviceName");

            Double price =
                    ((Number) request.get("price")).doubleValue();

            carServicesService.updateService(
                    id,
                    serviceName,
                    price
            );

            return ResponseEntity.ok(
                    Map.of(
                            "message",
                            "Service updated successfully"
                    )
            );

        } catch (RuntimeException e) {

            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(
                            Map.of(
                                    "message",
                                    e.getMessage()
                            )
                    );
        }
    }


    // =========================================================
    // DEACTIVATE SERVICE
    // =========================================================

    @DeleteMapping("/services/{id}")
    public ResponseEntity<?> removeService(
            @PathVariable Long id) {

        try {

            carServicesService.removeService(id);

            return ResponseEntity.ok(
                    Map.of(
                            "message",
                            "Service deactivated successfully"
                    )
            );

        } catch (RuntimeException e) {

            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(
                            Map.of(
                                    "message",
                                    e.getMessage()
                            )
                    );
        }
    }


    // =========================================================
    // ACTIVATE SERVICE
    // =========================================================

    @PatchMapping("/services/{id}/activate")
    public ResponseEntity<?> activateService(
            @PathVariable Long id) {

        try {

            carServicesService.activateService(id);

            return ResponseEntity.ok(
                    Map.of(
                            "message",
                            "Service activated successfully"
                    )
            );

        } catch (RuntimeException e) {

            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(
                            Map.of(
                                    "message",
                                    e.getMessage()
                            )
                    );
        }
    }


    // =========================================================
    // CHANGE MANAGER PASSWORD
    // =========================================================

    @PostMapping("/change-password")
    public ResponseEntity<?> changePassword(
            @RequestBody Map<String, String> request) {

        try {

            User manager = getLoggedInManager();

            String oldPassword =
                    request.get("oldPassword");

            String newPassword =
                    request.get("newPassword");

            managerService.changePassword(
                    manager.getId(),
                    oldPassword,
                    newPassword
            );

            return ResponseEntity.ok(
                    Map.of(
                            "message",
                            "Password changed successfully"
                    )
            );

        } catch (RuntimeException e) {

            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(
                            Map.of(
                                    "message",
                                    e.getMessage()
                            )
                    );
        }
    }


    // =========================================================
    // EDIT MANAGER PROFILE
    // =========================================================

    @PutMapping("/profile")
    public ResponseEntity<?> editProfile(
            @RequestBody UserDto userDto) {

        try {

            User manager =
                    getLoggedInManager();

            managerService.editPersonalInfo(
                    manager.getId(),
                    userDto
            );

            return ResponseEntity.ok(
                    Map.of(
                            "message",
                            "Profile updated successfully"
                    )
            );

        } catch (RuntimeException e) {

            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(
                            Map.of(
                                    "message",
                                    e.getMessage()
                            )
                    );
        }
    }


    // =========================================================
    // GENERATE REPORT PDF ENDPOINT
    // =========================================================

    @GetMapping("/report/pdf")
    public ResponseEntity<byte[]> generateReportPdf(

            @RequestParam String type,

            @RequestParam(required = false) String date,

            @RequestParam(required = false) String week,

            @RequestParam(required = false) String month,

            @RequestParam(required = false) String year,

            @RequestParam(required = false) String startDate,

            @RequestParam(required = false) String endDate) {

        try {

            getLoggedInManager();

            List<CarWashRecord> records =
                    carWashRecordRepo.findAll();

            List<CarWashRecord> filteredRecords =
                    filterRecords(
                            records,
                            type,
                            date,
                            week,
                            month,
                            year,
                            startDate,
                            endDate
                    );

            byte[] pdf = generatePdf(
                    filteredRecords,
                    type,
                    date,
                    week,
                    month,
                    year,
                    startDate,
                    endDate
            );

            HttpHeaders headers = new HttpHeaders();

            headers.setContentType(
                    MediaType.APPLICATION_PDF
            );

            headers.setContentDispositionFormData(
                    "attachment",
                    "car-wash-report.pdf"
            );

            return new ResponseEntity<>(
                    pdf,
                    headers,
                    HttpStatus.OK
            );

        } catch (Exception e) {

            e.printStackTrace();

            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .build();
        }
    }

}
