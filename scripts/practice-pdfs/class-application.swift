import Foundation
import CoreGraphics
import CoreText

// Run from the repository root, optionally passing an output directory.
let output = CommandLine.arguments.dropFirst().first ?? "public/adult-materials"
let directory = URL(fileURLWithPath: output, isDirectory: true)
try FileManager.default.createDirectory(at: directory, withIntermediateDirectories: true)
var page = CGRect(x: 0, y: 0, width: 595, height: 842)
let small = directory.appendingPathComponent("deigma-aitisis-mikro.pdf")
guard let pdf = CGContext(small as CFURL, mediaBox: &page, nil) else { exit(1) }
pdf.beginPDFPage(nil)
let lines = [
    "Πολιτιστικό Κέντρο «Ανοιχτή Αυλή»",
    "Δοκιμαστικό αποδεικτικό για την άσκηση αίτησης.",
    "Εκπαιδευτικό δείγμα χωρίς προσωπικά στοιχεία."
]
for (index, line) in lines.enumerated() {
    let font = CTFontCreateWithName("Helvetica" as CFString, index == 0 ? 20 : 14, nil)
    let attributes = [kCTFontAttributeName: font] as CFDictionary
    let text = CFAttributedStringCreate(nil, line as CFString, attributes)!
    pdf.textPosition = CGPoint(x: 56, y: 760 - 36 * index)
    CTLineDraw(CTLineCreateWithAttributedString(text), pdf)
}
pdf.endPDFPage()
pdf.closePDF()

let data = try Data(contentsOf: small)
// Insert comments before the cross-reference table to exceed the exercise's size limit.
let startXref = Data("startxref\n".utf8)
guard let marker = data.range(of: startXref, options: .backwards),
      let offset = Int(String(decoding: data[marker.upperBound...], as: UTF8.self)
        .prefix(while: { $0.isNumber })),
      data.indices.contains(offset),

      data[offset...].starts(with: Data("xref\n".utf8)) else { exit(1) }

let comments = Data(String(repeating: "%" + String(repeating: " ", count: 100) + "\n", count: 3000).utf8)
var large = Data(data[..<offset])
large.append(comments)
large.append(data[offset..<marker.lowerBound])
large.append(Data("startxref\n\(offset + comments.count)\n%%EOF\n".utf8))
try large.write(to: directory.appendingPathComponent("deigma-aitisis-megalo.pdf"))
